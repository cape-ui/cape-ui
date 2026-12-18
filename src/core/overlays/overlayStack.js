import { createStore } from '../state/store.js';

const BASE_Z_INDEX = 70;
const STEP = 5;

const store = createStore({ stack: [] });
let seq = 0;

export function registerOverlay() {
    const id = ++seq;

    store.set({ stack: [...store.get().stack, id] });

    return id;
}

export function unregisterOverlay(id) {
    store.set({ stack: store.get().stack.filter((entry) => entry !== id) });
}

export function isTopOverlay(id) {
    const { stack } = store.get();

    return stack[stack.length - 1] === id;
}

export function overlayZIndex(id) {
    const depth = store.get().stack.indexOf(id);

    return BASE_Z_INDEX + Math.max(0, depth) * STEP;
}

export function subscribeOverlayStack(listener) {
    return store.subscribe(listener);
}
