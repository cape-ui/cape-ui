import { createStore } from '../state/store.js';

export function clampFraction(fraction) {
    return Math.min(1, Math.max(0, fraction));
}

export function percent(fraction) {
    return `${clampFraction(fraction) * 100}%`;
}

export function fractionAt(clientX, box) {
    return clampFraction((clientX - box.left) / box.width);
}

export function keyMove(key, step) {
    return { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, Home: -1, End: 1 }[key];
}

/**
 * A bar with a handle, dragged or moved with the keyboard. `read` returns `value`, `buffered`
 * and `step` as shares from 0 to 1; `emit` reports `input` with the share the handle is moved to.
 *
 * @param {{read: () => {value: number, buffered: number, step: number}, emit: (name: string, fraction: number) => void, elements?: {bar?: () => HTMLElement|null, track?: () => HTMLElement|null}}} host
 */
export function createControlSlider({ read, emit, elements = {} }) {
    const store = createStore({ dragging: false });

    function view() {
        const { value, buffered } = read();

        return { dragging: store.get().dragging, valueWidth: percent(value), bufferedWidth: percent(buffered), valueNow: Math.round(value * 100) };
    }

    function pointed(event) {
        return fractionAt(event.clientX, elements.track().getBoundingClientRect());
    }

    function pointerDown(event) {
        if (event.button !== 0) {
            return;
        }

        elements.bar().setPointerCapture(event.pointerId);
        store.set({ dragging: true });
        emit('input', pointed(event));
    }

    function pointerMove(event) {
        if (store.get().dragging) {
            emit('input', pointed(event));
        }
    }

    function pointerUp() {
        store.set({ dragging: false });
    }

    function keydown(event) {
        const delta = keyMove(event.key, read().step);

        if (delta === undefined) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        emit('input', clampFraction(read().value + delta));
    }

    return { view, subscribe: store.subscribe, destroy() {}, pointerDown, pointerMove, pointerUp, keydown };
}
