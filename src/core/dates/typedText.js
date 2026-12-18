import { createStore } from '../state/store.js';

/**
 * The text in a typed field: what `display()` says, until someone types, and again as soon as
 * `identity()` names another value. A text that could not be read is `mistyped`.
 *
 * @param {{identity: () => unknown, display: () => string}} source
 */
export function createTypedText({ identity, display }) {
    const store = createStore({ revision: 0 });

    // Kept beside the store: it follows the value while the view is read, where telling the listeners would loop.
    const memory = { seen: identity(), text: display(), mistyped: false };

    function follow() {
        const now = identity();

        if (!Object.is(now, memory.seen)) {
            memory.seen = now;
            memory.text = display();
            memory.mistyped = false;
        }

        return memory;
    }

    function read() {
        const { text, mistyped } = follow();

        return { text, mistyped };
    }

    function set(patch) {
        const before = read();
        const after = { ...before, ...patch };

        if (after.text === before.text && after.mistyped === before.mistyped) {
            return;
        }

        Object.assign(memory, after);
        store.set({ revision: store.get().revision + 1 });
    }

    return { read, set, subscribe: store.subscribe };
}
