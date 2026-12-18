import { copyText } from '../behaviour/clipboard.js';
import { createStore } from '../state/store.js';

const COPIED_FOR = 2000;

export function createCodeBlock({ read, elements = {}, copy = copyText }) {
    const store = createStore({ copied: false });

    let timer = null;

    async function copyCode() {
        const done = await copy(read().code || (elements.body?.()?.textContent ?? ''));

        if (!done) {
            return;
        }

        store.set({ copied: true });
        clearTimeout(timer);
        timer = setTimeout(() => store.set({ copied: false }), COPIED_FOR);
    }

    function destroy() {
        clearTimeout(timer);
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy, copy: copyCode };
}
