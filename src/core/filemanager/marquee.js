import { createStore } from '../state/store.js';
import { hasMod } from './shortcuts.js';

const THRESHOLD = 4;
const EDGE = 32;
const SCROLL_STEP = 14;

export function boxBetween(origin, point) {
    return { left: Math.min(origin.x, point.x), top: Math.min(origin.y, point.y), width: Math.abs(point.x - origin.x), height: Math.abs(point.y - origin.y) };
}

export function isDrag(origin, point) {
    return Math.hypot(point.x - origin.x, point.y - origin.y) >= THRESHOLD;
}

export function touches(box, corner, size) {
    return corner.x < box.left + box.width && corner.x + size.width > box.left && corner.y < box.top + box.height && corner.y + size.height > box.top;
}

export function edgeScroll(pointerY, rect) {
    return pointerY > rect.bottom - EDGE ? SCROLL_STEP : pointerY < rect.top + EDGE ? -SCROLL_STEP : 0;
}

/**
 * A box drawn with the pointer over the empty part of a pane, selecting what it touches.
 *
 * @param {{pane: () => HTMLElement|null, canStart: () => boolean, currentKeys: () => string[], onChange: (keys: string[], anchor: string|null) => void}} host
 */
export function createMarquee({ pane, canStart, currentKeys, onChange }) {
    const store = createStore({ box: null });

    let origin = null;
    let pointer = null;
    let baseKeys = [];
    let frame = null;
    let swallowNextClick = false;

    function toContent(clientX, clientY) {
        const rect = pane().getBoundingClientRect();

        return { x: clientX - rect.left + pane().scrollLeft, y: clientY - rect.top + pane().scrollTop };
    }

    function start(event) {
        if (event.button !== 0 || !pane() || !canStart() || event.target.closest('[data-item-key], button, input, a, thead')) {
            return;
        }

        event.preventDefault();
        origin = toContent(event.clientX, event.clientY);
        pointer = { x: event.clientX, y: event.clientY };
        baseKeys = event.shiftKey || hasMod(event) ? currentKeys() : [];
        window.addEventListener('mousemove', move);
        window.addEventListener('mouseup', end);
    }

    function move(event) {
        pointer = { x: event.clientX, y: event.clientY };
        update();
    }

    function update() {
        const point = toContent(pointer.x, pointer.y);

        if (!store.get().box && !isDrag(origin, point)) {
            return;
        }

        const box = boxBetween(origin, point);
        store.set({ box });

        const hits = Array.from(pane().querySelectorAll('[data-item-key]')).filter((element) => {
            const rect = element.getBoundingClientRect();

            return touches(box, toContent(rect.left, rect.top), rect);
        }).map((element) => element.dataset.itemKey);

        onChange([...new Set([...baseKeys, ...hits])], hits.at(-1) ?? null);
        scrollNearEdge();
    }

    function scrollNearEdge() {
        cancelAnimationFrame(frame);
        const step = edgeScroll(pointer.y, pane().getBoundingClientRect());

        if (step !== 0) {
            frame = requestAnimationFrame(() => {
                pane().scrollTop += step;
                update();
            });
        }
    }

    function end() {
        window.removeEventListener('mousemove', move);
        window.removeEventListener('mouseup', end);
        cancelAnimationFrame(frame);
        swallowNextClick = store.get().box !== null;
        store.set({ box: null });
        origin = null;
    }

    function consumeClick() {
        const swallowed = swallowNextClick;
        swallowNextClick = false;

        return swallowed;
    }

    function destroy() {
        if (origin) {
            end();
        }
    }

    return { store, start, consumeClick, destroy };
}
