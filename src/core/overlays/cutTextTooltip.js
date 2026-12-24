import { createStore, deferred } from '../state/store.js';
import { createTooltip } from './tooltip.js';

/** The full texts inside an element that end in an ellipsis, from top to bottom. */
export function cutTexts(element) {
    return [...element.querySelectorAll('*')]
        .filter((node) => node.scrollWidth > node.clientWidth && getComputedStyle(node).textOverflow === 'ellipsis')
        .map((node) => node.textContent.trim());
}

/**
 * One tooltip for many rows, showing what is cut off in the row under the pointer or the keyboard.
 * A row in which everything fits has none. The rows pass their own events in; `elements` returns the
 * rendered `tip`, `read` the `placement` and `delay`.
 *
 * @param {{read: () => object, elements?: {tip?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createCutTextTooltip({ read, elements = {}, afterRender = deferred }) {
    const store = createStore({ lines: [] });
    let row = null;

    const tooltip = createTooltip({
        read: () => ({ ...read(), text: store.get().lines.join('\n') }),
        elements: { trigger: () => row, anchor: () => row, tip: () => elements.tip?.() },
        afterRender,
    });

    function moveTo(target) {
        if (target !== row) {
            tooltip.destroy();
        }

        row = target;
        store.set({ lines: cutTexts(target) });
    }

    function mouseEnter(event) {
        moveTo(event.currentTarget);
        tooltip.mouseEnter();
    }

    function focusIn(event) {
        moveTo(event.currentTarget);
        tooltip.focusIn(event);
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), tooltip.subscribe(listener)];

        return () => stops.forEach((stop) => stop());
    }

    return {
        view: () => ({ ...tooltip.view(), lines: store.get().lines }),
        subscribe,
        mount: tooltip.mount,
        destroy: tooltip.destroy,
        mouseEnter,
        mouseLeave: tooltip.mouseLeave,
        focusIn,
        focusOut: tooltip.focusOut,
        pointerDown: tooltip.pointerDown,
    };
}
