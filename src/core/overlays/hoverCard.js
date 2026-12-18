import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

/**
 * The behaviour of a panel that opens while the pointer rests on its trigger, free of any framework.
 *
 * `read` returns the current settings: `open`, `openDelay`, `closeDelay` and `disabled`. `emit`
 * reports `update:open` with each change of whether the card shows. The host calls `sync()` whenever
 * a setting behind `observed()` changes.
 *
 * @param {{read: () => object, emit: (name: string, shown: boolean) => void}} host
 */
export function createHoverCard({ read, emit }) {
    const store = createStore({ shown: read().open });

    let timer = null;

    function view() {
        return { shown: store.get().shown };
    }

    function set(value) {
        clearTimeout(timer);
        if (store.get().shown === value) {
            return;
        }
        store.set({ shown: value });
        emit('update:open', value);
    }

    function enter(event) {
        if (read().disabled || event.pointerType === 'touch') {
            return;
        }
        clearTimeout(timer);
        timer = setTimeout(() => set(true), store.get().shown ? 0 : read().openDelay);
    }

    function leave() {
        clearTimeout(timer);
        timer = setTimeout(() => set(false), read().closeDelay);
    }

    function openChanged(wanted) {
        store.set({ shown: wanted && !read().disabled });
    }

    function disabledChanged(disabled) {
        if (disabled) {
            set(false);
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, openChanged);
    reactions.onSetting(() => read().disabled, disabledChanged);

    function destroy() {
        clearTimeout(timer);
    }

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, enter, leave };
}
