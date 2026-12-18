import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { countReach, filterTree, pathSegments, selectableIndexes, stepSelectable, treeIndent } from './treeOptions.js';

// The tree is identical for every row, so the first picker to open pays for all of them. Module scope: one list per address, shared by every instance.
const cache = new Map();

const refetched = new Set();

function sameItems(a, b) {
    return a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
}

/**
 * The behaviour of a picker for one entry of a tree, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `options`, `optionsUrl`, `selectedPath`,
 * `separator`, `resultLimit` and `disabled`. `emit` receives the name of the event —
 * `update:modelValue` with the picked id, `open` or `close`. `request` loads the body behind an
 * address. `elements` returns the rendered `search` and `list` once they exist. `afterRender`
 * runs a callback once the framework has drawn the state it was called in.
 *
 * @param {{read: () => object, emit: (name: string, value?: string|number|null) => void, request: (url: string) => Promise<{data?: Array<object>}>, elements?: {search?: () => {focus: () => void}|null, list?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createTreeSelect({ read, emit, request, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, query: '', loading: false, failed: false, revision: 0 });

    // Kept beside the store: it follows the settings while the view is read, where telling the listeners would loop.
    const memory = {
        options: read().options ?? cache.get(read().optionsUrl)?.data ?? [],
        offered: read().options,
        highlighted: 0,
        seen: null,
    };

    function touch() {
        store.set({ revision: store.get().revision + 1 });
    }

    function snapshot(list, settings) {
        const query = store.get().query;

        return { list, parts: [query, memory.options, memory.options.length, settings.resultLimit, query.trim() ? settings.separator : null] };
    }

    function differs(next) {
        return !sameItems(next.parts, memory.seen.parts) || !sameItems(next.list, memory.seen.list);
    }

    function follow() {
        const settings = read();

        if (settings.options !== memory.offered) {
            memory.offered = settings.options;
            memory.options = settings.options || memory.options;
        }

        const list = filterTree(memory.options, store.get().query, settings);
        const next = snapshot(list, settings);

        if (memory.seen && differs(next) && !list[memory.highlighted]?.selectable) {
            memory.highlighted = selectableIndexes(list)[0] ?? 0;
        }

        memory.seen = next;

        return list;
    }

    function isSelected(option) {
        return String(option.id) === String(read().modelValue);
    }

    function view() {
        const settings = read();
        const state = store.get();
        const list = follow();
        const picked = memory.options.find(isSelected) ?? null;
        const path = picked?.path ?? settings.selectedPath ?? '';
        const reach = countReach(memory.options, state.query);

        return {
            open: state.open,
            query: state.query,
            loading: state.loading,
            failed: state.failed,
            highlighted: memory.highlighted,
            options: list,
            picked,
            path,
            segments: pathSegments(path, settings.separator),
            // Not `picked`: the options arrive with the first open, so until then a selection is known
            // only from the outside, and the clear button would be missing.
            hasValue: settings.modelValue !== null && settings.modelValue !== undefined && settings.modelValue !== '',
            selectableCount: selectableIndexes(list).length,
            cut: reach > settings.resultLimit ? { shown: settings.resultLimit, total: reach } : null,
            state: state.open ? 'open' : 'closed',
        };
    }

    function highlight(index) {
        if (memory.highlighted !== index) {
            memory.highlighted = index;
            touch();
        }
    }

    function highlightFirst() {
        highlight(selectableIndexes(follow())[0] ?? 0);
    }

    function setOptions(list) {
        if (memory.options !== list) {
            memory.options = list;
            touch();
        }
    }

    async function loadOptions() {
        const url = read().optionsUrl;

        if (read().options || !url) {
            return;
        }

        const entry = cache.get(url);

        if (entry?.data) {
            setOptions(entry.data);

            return;
        }

        store.set({ loading: true, failed: false });

        try {
            const pending = entry?.request ?? request(url);
            cache.set(url, { request: pending });
            const body = await pending;
            const list = body?.data ?? [];
            cache.set(url, { data: list });

            if (read().optionsUrl === url) {
                setOptions(list);
            }
        } catch (error) {
            cache.delete(url);
            store.set({ failed: true });
        } finally {
            store.set({ loading: false });
        }
    }

    async function refresh() {
        cache.delete(read().optionsUrl);

        return loadOptions();
    }

    async function valueChanged() {
        const { modelValue, options, optionsUrl } = read();

        if (modelValue == null || options || !optionsUrl || refetched.has(optionsUrl) || !cache.get(optionsUrl)?.data) {
            return;
        }

        if (!memory.options.some((option) => String(option.id) === String(modelValue))) {
            refetched.add(optionsUrl);
            await refresh();
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().modelValue, () => valueChanged());

    function show() {
        if (read().disabled || store.get().open) {
            return Promise.resolve();
        }

        follow();
        store.set({ open: true, query: '' });
        memory.highlighted = selectableIndexes(follow())[0] ?? 0;
        touch();
        emit('open');
        loadOptions();

        return new Promise((resolve) => {
            afterRender(() => {
                elements.search?.()?.focus();
                resolve();
            });
        });
    }

    function close() {
        if (!store.get().open) {
            return;
        }

        store.set({ open: false });
        emit('close');
    }

    function pick(option) {
        if (!option?.selectable) {
            return;
        }

        emit('update:modelValue', option.id);
        close();
    }

    function clear() {
        emit('update:modelValue', null);
        close();
    }

    function setQuery(query) {
        if (query === store.get().query) {
            return;
        }

        follow();
        store.set({ query });
        highlightFirst();
    }

    function step(direction) {
        highlight(stepSelectable(selectableIndexes(follow()), memory.highlighted, direction));
    }

    function scrollToHighlighted() {
        afterRender(() => {
            elements.list?.()?.querySelector('[data-highlighted="true"]')?.scrollIntoView({ block: 'nearest' });
        });
    }

    function keydown(event) {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            step(1);
            scrollToHighlighted();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            step(-1);
            scrollToHighlighted();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const hit = follow()[memory.highlighted];

            if (hit) {
                pick(hit);
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            close();
        }
    }

    return {
        view,
        subscribe: store.subscribe,
        destroy() {},
        observed: reactions.observed,
        sync: reactions.sync,
        show,
        close,
        pick,
        clear,
        setQuery,
        highlight,
        keydown,
        loadOptions,
        refresh,
        toggle: () => (store.get().open ? close() : show()),
        isSelected,
        indent: treeIndent,
    };
}
