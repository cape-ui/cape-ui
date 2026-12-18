import { createStore } from '../state/store.js';

const IDLE_MS = 2500;

/**
 * The controls over the picture, which fade out while nothing moves. `hidesWhenIdle` says
 * whether they may fade at all right now, `mayHide` whether they still may once the time is up,
 * `inUse` whether a pointer or the keyboard rests on one of them.
 *
 * @param {{hidesWhenIdle: () => boolean, mayHide: () => boolean, inUse: () => boolean}} host
 */
export function createIdleChrome({ hidesWhenIdle, mayHide, inUse }) {
    const store = createStore({ hidden: false });
    let timer = null;

    function rest() {
        clearTimeout(timer);
    }

    function show() {
        rest();
        store.set({ hidden: false });
    }

    function wake() {
        show();

        if (hidesWhenIdle()) {
            timer = setTimeout(hideIdle, IDLE_MS);
        }
    }

    function hideIdle() {
        const busy = inUse();

        if (mayHide() && !busy) {
            store.set({ hidden: true });
        }
    }

    function toggle() {
        store.set({ hidden: !store.get().hidden });

        if (!store.get().hidden) {
            wake();
        }
    }

    return { store, rest, show, wake, toggle };
}
