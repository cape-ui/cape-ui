import { createStore } from '../state/store.js';

const STEP = 16;

export function clampWidth(width, { min, max }) {
    return Math.round(Math.min(max, Math.max(min, width)));
}

export function draggedWidth(startWidth, delta, edge) {
    return edge === 'left' ? startWidth - delta : startWidth + delta;
}

export function nudgedWidth(width, key, edge) {
    const grows = (key === 'ArrowLeft') === (edge === 'left');

    return width + (grows ? STEP : -STEP);
}

/**
 * The divider of a side column. `read` returns `modelValue`, `min`, `max`, `reset` and `edge`;
 * `emit` reports `update:modelValue` with the new width and `commit` once it is settled.
 *
 * @param {{read: () => object, emit: (name: string, payload?: number) => void}} host
 */
export function createPaneResizer({ read, emit }) {
    const store = createStore({ dragging: false });
    let startX = 0;
    let startWidth = 0;

    function start(event) {
        store.set({ dragging: true });
        startX = event.clientX;
        startWidth = read().modelValue;
        event.target.setPointerCapture(event.pointerId);
    }

    function move(event) {
        if (store.get().dragging) {
            emit('update:modelValue', clampWidth(draggedWidth(startWidth, event.clientX - startX, read().edge), read()));
        }
    }

    function end() {
        if (store.get().dragging) {
            store.set({ dragging: false });
            emit('commit');
        }
    }

    function nudge(event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        emit('update:modelValue', clampWidth(nudgedWidth(read().modelValue, event.key, read().edge), read()));
        emit('commit');
    }

    function restore() {
        emit('update:modelValue', read().reset);
        emit('commit');
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy: () => {}, start, move, end, nudge, restore };
}
