import { createStore, deferred } from '../state/store.js';
import { followWidth, resolveMenuWidth } from './menuWidth.js';
import { chosenKeys } from './multiSelect.js';
import { nextPickable, optionIndent } from './optionList.js';
import { createOptionSearch, filterOptions, normalizeOptions } from './optionSearch.js';
import { previewNames } from './pickPreview.js';

/**
 * In the order the options are offered, not the order they were ticked: the same selection
 * then always reads the same way. Picks the list no longer knows come last.
 */
export function pickedInOrder(offered, values) {
    const chosen = chosenKeys(values);
    const listed = offered
        .filter((option) => chosen.has(String(option.value)))
        .map((option) => option.value);
    const listedKeys = new Set(listed.map((value) => String(value)));

    return [...listed, ...values.filter((value) => !listedKeys.has(String(value)))];
}

/**
 * The behaviour of a searchable list of checkboxes behind a trigger, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `options`, `previewLimit`, `previewChars`,
 * the search settings of `filterOptions` and the width settings of `resolveMenuWidth`. `emit`
 * receives the name of the event — `update:modelValue` with the new list of values, `open` or
 * `close`. `elements` returns the rendered `trigger`, `list` and `search` once they exist.
 * `afterRender` runs a callback once the framework has drawn the state it was called in.
 *
 * @param {{read: () => object, emit: (name: string, values?: Array<string|number>) => void, elements?: {trigger?: () => Element|null, list?: () => HTMLElement|null, search?: () => {focus: () => void}|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createMultiCombobox({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, query: '', highlighted: 0, triggerWidth: 0 });
    const search = createOptionSearch({ read });
    const width = followWidth(elements.trigger, (triggerWidth) => store.set({ triggerWidth }));

    /** A lazy list forgets its options on close, so every pick remembers its own label here. */
    const picked = new Map();

    function offered() {
        return normalizeOptions(read().options);
    }

    function options() {
        return filterOptions(offered(), search.store.get().remoteOptions, store.get().query, read());
    }

    function chosen() {
        return chosenKeys(read().modelValue);
    }

    function isChecked(option) {
        return chosen().has(String(option.value));
    }

    function labelOf(known, value) {
        const key = String(value);

        return known.find((option) => String(option.value) === key)?.label
            ?? picked.get(key)
            ?? key;
    }

    function view() {
        const settings = read();
        const state = store.get();
        const { remoteOptions, loading } = search.store.get();
        const list = normalizeOptions(settings.options);
        const known = [...list, ...(remoteOptions ?? [])];
        const count = chosenKeys(settings.modelValue).size;
        const values = pickedInOrder(list, settings.modelValue);
        const labels = values.map((value) => String(labelOf(known, value)));

        return {
            open: state.open,
            query: state.query,
            highlighted: state.highlighted,
            loading,
            options: filterOptions(list, remoteOptions, state.query, settings),
            count,
            values,
            labels,
            preview: count === 0 ? '' : previewNames(labels, settings),
            menuWidth: resolveMenuWidth(settings, state.triggerWidth),
            state: state.open ? 'open' : (count > 0 ? 'set' : 'empty'),
        };
    }

    function optionState(option, index) {
        if (isChecked(option)) {
            return 'checked';
        }

        return index === store.get().highlighted ? 'highlighted' : undefined;
    }

    function toggleOption(option) {
        if (option.disabled) {
            return;
        }

        const key = String(option.value);
        const values = read().modelValue;

        if (chosen().has(key)) {
            picked.delete(key);
            emit('update:modelValue', values.filter((value) => String(value) !== key));

            return;
        }

        picked.set(key, String(option.label ?? option.value));
        emit('update:modelValue', [...values, option.value]);
    }

    function clear() {
        picked.clear();
        emit('update:modelValue', []);
    }

    function show() {
        if (store.get().open) {
            return;
        }

        search.reset();
        store.set({ open: true, query: '', highlighted: 0 });
        width.follow();
        emit('open');
        afterRender(() => elements.search?.()?.focus());
    }

    function close() {
        if (!store.get().open) {
            return;
        }

        store.set({ open: false });
        width.stop();
        emit('close');
    }

    function toggleOpen() {
        store.get().open ? close() : show();
    }

    function setQuery(query) {
        if (query === store.get().query) {
            return;
        }

        store.set({ query, highlighted: 0 });
        search.search(query);
    }

    function highlight(index) {
        store.set({ highlighted: index });
    }

    function keydown(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            store.set({ highlighted: nextPickable(options(), store.get().highlighted, event.key === 'ArrowDown' ? 1 : -1) });
            afterRender(() => elements.list?.()?.querySelector(`[data-index="${store.get().highlighted}"]`)?.scrollIntoView({ block: 'nearest' }));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const hit = options()[store.get().highlighted];

            if (hit) {
                toggleOption(hit);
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
        search.reset();
        width.stop();
    }

    return { view, subscribe, destroy, show, close, toggleOpen, toggleOption, clear, setQuery, highlight, keydown, isChecked, optionState, indent: optionIndent };
}
