import { createStore } from '../state/store.js';

/**
 * Steps through the pictures on a timer. `advance` steps and tells whether it could; `interval`
 * is the time on one picture; while `waits()` is true the timer rests, as a video ends the
 * slide itself through `advanceNow`.
 *
 * @param {{advance: () => boolean, interval: () => number, waits: () => boolean}} host
 */
export function createSlideshow({ advance, interval, waits }) {
    const store = createStore({ playing: false, key: 0 });
    let timer = null;

    function schedule() {
        clearTimeout(timer);
        store.set({ key: store.get().key + 1 });

        if (!waits()) {
            timer = setTimeout(advanceNow, interval());
        }
    }

    function advanceNow() {
        if (advance()) {
            schedule();
        } else {
            stop();
        }
    }

    function start() {
        store.set({ playing: true });
        schedule();
    }

    function stop() {
        store.set({ playing: false });
        clearTimeout(timer);
    }

    return { store, start, stop, advanceNow };
}
