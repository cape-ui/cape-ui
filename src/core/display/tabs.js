import { createStore } from '../state/store.js';

export function reachableTabs(items) {
    return items.filter((item) => item.disabled !== true);
}

export function tabStop(items, modelValue) {
    const reachable = reachableTabs(items);

    return (reachable.find((item) => item.key === modelValue) ?? reachable[0])?.key;
}

export function tabState(item, modelValue) {
    if (modelValue === item.key) {
        return 'active';
    }

    return item.disabled === true ? 'disabled' : 'inactive';
}

export function tabTarget(key, from, last) {
    return { ArrowRight: from === last ? 0 : from + 1, ArrowLeft: from === 0 ? last : from - 1, Home: 0, End: last }[key];
}

/** Moves the focus along a row of tabs by its arrow keys; returns the position it went to, `undefined` for any other key. */
export function stepTabs(event) {
    const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]:not([disabled])')];
    const from = tabs.indexOf(event.target.closest('[role="tab"]'));
    const to = tabTarget(event.key, from, tabs.length - 1);

    if (from === -1 || to === undefined || event.altKey || event.ctrlKey || event.metaKey) {
        return undefined;
    }

    event.preventDefault();
    tabs[to].focus();

    return to;
}

export function hasTabCount(item) {
    return item.count !== null && item.count !== undefined;
}

export function createTabs({ read, emit }) {
    const store = createStore({ markUnderPointer: null });

    function view() {
        const { items, modelValue } = read();

        return { markUnderPointer: store.get().markUnderPointer, stop: tabStop(items, modelValue) };
    }

    function keydown(event) {
        const to = stepTabs(event);

        if (to !== undefined) {
            emit('update:modelValue', reachableTabs(read().items)[to].key);
        }
    }

    function enterMark(key) {
        store.set({ markUnderPointer: key });
    }

    function leaveMark() {
        store.set({ markUnderPointer: null });
    }

    return { view, subscribe: store.subscribe, destroy() {}, keydown, enterMark, leaveMark };
}
