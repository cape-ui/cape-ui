import { createStore } from '../state/store.js';

const FALLBACK_WIDTH = 320;

export function createSearchTips({ emit, elements = {} }) {
    const store = createStore({ isOpen: false, width: FALLBACK_WIDTH });

    function toggle() {
        store.set({ width: elements.anchor?.()?.offsetWidth ?? FALLBACK_WIDTH, isOpen: !store.get().isOpen });
    }

    function close() {
        store.set({ isOpen: false });
    }

    function pick(tip) {
        close();
        emit('pick', tip.example);
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy() {}, toggle, close, pick };
}
