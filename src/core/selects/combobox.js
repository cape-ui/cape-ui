import { createStore, deferred } from '../state/store.js';
import { followWidth, resolveMenuWidth } from './menuWidth.js';
import { nextPickable, optionIndent } from './optionList.js';
import { createOptionSearch, filterOptions, normalizeOptions } from './optionSearch.js';

const TYPEAHEAD_RESET = 600;

/**
 * The behaviour of a select with a searchable list, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `options`, `emptyValue`, `searchable`,
 * `disabled`, `selectedLabel`, the search settings of `filterOptions` and the width settings of
 * `resolveMenuWidth`. `emit` reports `update:modelValue` with a newly picked value. `elements` returns the rendered
 * `trigger`, `list` and `search` once they exist. `afterRender` runs a callback once the
 * framework has drawn the state it was called in.
 *
 * @param {{read: () => object, emit: (name: string, value: string|number|null) => void, elements?: {trigger?: () => Element|null, list?: () => HTMLElement|null, search?: () => {focus: () => void}|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createCombobox({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, query: '', highlighted: 0, picked: null, triggerWidth: 0 });
    const search = createOptionSearch({ read });

    const width = followWidth(elements.trigger, (triggerWidth) => store.set({ triggerWidth }));

    let typed = '';
    let typedTimer = null;

    function options() {
        return filterOptions(normalizeOptions(read().options), search.store.get().remoteOptions, store.get().query, read());
    }

    function isSelected(option) {
        return String(option.value) === String(read().modelValue);
    }

    function view() {
        const settings = read();
        const state = store.get();
        const { remoteOptions, loading } = search.store.get();
        const offered = normalizeOptions(settings.options);
        const known = [...offered, ...(remoteOptions ?? [])];
        const target = String(settings.modelValue);
        // A lazy list forgets its options on close, so what was picked is remembered here.
        const picked = state.picked && String(state.picked.value) === target ? state.picked : null;
        const match = known.find((option) => String(option.value) === target) ?? null;
        const hasValue = settings.modelValue !== settings.emptyValue && settings.modelValue !== '' && settings.modelValue != null;

        return {
            open: state.open,
            query: state.query,
            highlighted: state.highlighted,
            loading,
            options: filterOptions(offered, remoteOptions, state.query, settings),
            hasValue,
            selectedOption: picked ?? match,
            selectedName: picked ? picked.label : (match?.label ?? settings.selectedLabel ?? ''),
            menuWidth: resolveMenuWidth(settings, state.triggerWidth),
            state: state.open ? 'open' : (hasValue ? 'set' : 'empty'),
        };
    }

    function optionState(option, index) {
        if (isSelected(option)) {
            return 'selected';
        }

        if (option.disabled) {
            return 'heading';
        }

        return index === store.get().highlighted ? 'highlighted' : undefined;
    }

    function scrollToHighlighted() {
        elements.list?.()?.querySelector(`[data-index="${store.get().highlighted}"]`)?.scrollIntoView({ block: 'nearest' });
    }

    function toggle() {
        if (read().disabled) {
            return;
        }

        if (store.get().open) {
            close();

            return;
        }

        search.reset();
        store.set({ open: true, query: '', highlighted: 0 });
        width.follow();

        afterRender(() => {
            if (read().searchable) {
                elements.search?.()?.focus();

                return;
            }

            // Without a search box the list carries the keyboard, so it opens on the set value.
            const at = options().findIndex(isSelected);

            store.set({ highlighted: at >= 0 ? at : 0 });
            elements.list?.()?.focus();
            scrollToHighlighted();
        });
    }

    function close() {
        if (!store.get().open) {
            return;
        }

        store.set({ open: false });
        width.stop();

        // The list held the keyboard, so the trigger takes it back rather than dropping it on the page.
        if (!read().searchable) {
            elements.trigger?.()?.querySelector('button')?.focus();
        }
    }

    function select(value) {
        const option = options().find((candidate) => String(candidate.value) === String(value));

        if (option?.disabled) {
            return;
        }

        store.set({ picked: option ? { ...option } : null });
        emit('update:modelValue', value);
        close();
    }

    function clear() {
        store.set({ picked: null });
        emit('update:modelValue', read().emptyValue);
        close();
    }

    function setQuery(query) {
        store.set({ query, highlighted: 0 });
        search.search(query);
    }

    function highlight(index) {
        store.set({ highlighted: index });
    }

    // The letters typed in quick succession jump to the entry they start, as a plain picker does.
    function typeahead(key) {
        clearTimeout(typedTimer);
        typed += key.toLowerCase();
        typedTimer = setTimeout(() => { typed = ''; }, TYPEAHEAD_RESET);

        const at = options().findIndex((option) => !option.disabled && String(option.label).toLowerCase().startsWith(typed));

        if (at >= 0) {
            store.set({ highlighted: at });
            scrollToHighlighted();
        }
    }

    function keydown(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            store.set({ highlighted: nextPickable(options(), store.get().highlighted, event.key === 'ArrowDown' ? 1 : -1) });
            scrollToHighlighted();
        } else if (!read().searchable && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            typeahead(event.key);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const hit = options()[store.get().highlighted];

            if (hit && !hit.disabled) {
                select(hit.value);
            }
        } else if (event.key === 'Escape') {
            close();
        }
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), search.store.subscribe(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function destroy() {
        clearTimeout(typedTimer);
        search.reset();
        width.stop();
    }

    return { view, subscribe, destroy, toggle, close, select, clear, setQuery, highlight, keydown, isSelected, optionState, indent: optionIndent };
}
