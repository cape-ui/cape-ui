import { createStore } from '../state/store.js';
import { followWidth, resolveMenuWidth } from './menuWidth.js';
import { previewNames } from './pickPreview.js';

export function selectEntries(options) {
    return Array.isArray(options)
        ? options.map((option) => ({ ...option, label: String(option.label ?? option.value) }))
        : Object.entries(options).map(([value, label]) => ({ value, label: String(label) }));
}

export function chosenKeys(values) {
    return new Set(values.map((value) => String(value)));
}

export function valuesAfterToggle(entries, chosen, value) {
    const key = String(value);

    return entries
        .filter((entry) => (String(entry.value) === key ? !chosen.has(key) : chosen.has(String(entry.value))))
        .map((entry) => entry.value);
}

/**
 * The behaviour of a list of checkboxes behind a trigger, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `options`, `placeholder`, `previewLimit`,
 * `previewChars` and the width settings of `resolveMenuWidth`. `emit` receives the name of the
 * event and the new list of values. `elements` returns the rendered `trigger` once it exists.
 *
 * @param {{read: () => object, emit: (name: string, values: Array<string|number>) => void, elements?: {trigger?: () => Element|null}}} host
 */
export function createMultiSelect({ read, emit, elements = {} }) {
    const store = createStore({ open: false, triggerWidth: 0 });
    const width = followWidth(elements.trigger, (triggerWidth) => store.set({ triggerWidth }));

    function entries() {
        return selectEntries(read().options);
    }

    function chosen() {
        return chosenKeys(read().modelValue);
    }

    function label(list, keys, settings) {
        if (keys.size === 0) {
            return settings.placeholder;
        }

        // In the order the options are offered, not the order they were ticked: the same selection
        // then always reads the same way.
        const picked = list.filter((entry) => keys.has(String(entry.value)));

        return previewNames(picked.map((entry) => entry.label), settings);
    }

    function view() {
        const settings = read();
        const state = store.get();
        const list = entries();
        const keys = chosen();

        return {
            open: state.open,
            count: keys.size,
            label: label(list, keys, settings),
            entries: list,
            menuWidth: resolveMenuWidth(settings, state.triggerWidth),
            state: state.open ? 'open' : (keys.size > 0 ? 'set' : 'empty'),
        };
    }

    function show() {
        store.set({ open: true });
        width.follow();
    }

    function close() {
        store.set({ open: false });
        width.stop();
    }

    function toggleOpen() {
        store.get().open ? close() : show();
    }

    function toggle(value) {
        emit('update:modelValue', valuesAfterToggle(entries(), chosen(), value));
    }

    function clear() {
        emit('update:modelValue', []);
    }

    function isChosen(entry) {
        return chosen().has(String(entry.value));
    }

    return { view, subscribe: store.subscribe, destroy: width.stop, toggleOpen, close, toggle, clear, isChosen };
}
