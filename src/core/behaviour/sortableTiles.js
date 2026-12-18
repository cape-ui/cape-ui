import { createStore, deferred } from '../state/store.js';

const SETTLE_MS = 160;

export function slotAt(slots, pageX, pageY) {
    for (let i = 0; i < slots.length; i += 1) {
        const slot = slots[i];

        if (pageX >= slot.left && pageX <= slot.right && pageY >= slot.top && pageY <= slot.bottom) {
            return i;
        }
    }

    return -1;
}

export function moveItem(list, from, to) {
    const next = [...list];
    const [held] = next.splice(from, 1);

    next.splice(to, 0, held);

    return next;
}

/**
 * Dragging a tile into a new place, by pointer events rather than by the browser's own drag:
 * the tile follows the finger, the gap the others open up is the preview, and the list is
 * reordered as the pointer travels instead of once on release.
 *
 * `container` returns the element holding the tiles, each marked with the given attribute.
 * `list` reads and replaces the working array — it is reordered as the drag goes on.
 *
 * @param {{container: () => HTMLElement|null, list: {get: () => unknown[], set: (next: unknown[]) => void}, attribute?: string, onReorder?: ((list: unknown[]) => void)|null, enabled?: () => boolean, threshold?: number, afterRender?: (callback: () => void) => void}} host
 */
export function createSortableTiles({ container, list, attribute = 'data-tile', onReorder = null, enabled = () => true, threshold = 0, afterRender = deferred }) {
    const store = createStore({ heldIndex: -1, heldOffset: { x: 0, y: 0 }, settling: false, settleIndex: -1 });

    let slots = [];
    let grabX = 0;
    let grabY = 0;
    let pressIndex = -1;
    let started = false;
    let lastPressDragged = false;
    let settleTimer = null;
    let releaseTimer = null;

    /**
     * The grid the tiles sit in, measured once when a drag begins. Reading live element
     * positions instead would fight the move animation: right after a swap the tiles are
     * still travelling, so the pointer would appear to be over the wrong one and the swap
     * would be undone on the very next event. Page coordinates keep it valid across scrolling.
     */
    function measureSlots() {
        const items = container()?.querySelectorAll(`[${attribute}]`) ?? [];

        slots = Array.from(items).map((el) => {
            const rect = el.getBoundingClientRect();

            return {
                left: rect.left + window.scrollX,
                right: rect.right + window.scrollX,
                top: rect.top + window.scrollY,
                bottom: rect.bottom + window.scrollY,
            };
        });
    }

    function tileAt(index) {
        return container()?.querySelectorAll(`[${attribute}]`)[index] ?? null;
    }

    /**
     * Written straight onto the element rather than through `styleFor()`: a render on every
     * pointer event would restart a surrounding list animation each time, and the tiles
     * making way would jitter instead of gliding.
     */
    function placeHeld() {
        const { heldIndex, heldOffset } = store.get();

        tileAt(heldIndex)?.style.setProperty('translate', `${heldOffset.x}px ${heldOffset.y}px`);
    }

    // The pointer is captured on the container, never on the tile: reordering moves the
    // tile's node, and a moved node loses its capture — which ended the drag by itself.
    function startDrag(pointerId) {
        started = true;
        lastPressDragged = true;
        store.set({ heldIndex: pressIndex });
        container()?.setPointerCapture?.(pointerId);
    }

    function grab(index, event) {
        if (!enabled() || (event.pointerType === 'mouse' && event.button !== 0)) {
            return;
        }

        clearTimeout(settleTimer);
        store.set({ settling: false, settleIndex: -1 });
        measureSlots();
        pressIndex = index;
        started = false;
        lastPressDragged = false;
        store.set({ heldOffset: { x: 0, y: 0 } });
        grabX = event.pageX;
        grabY = event.pageY;

        // Without a threshold the press is the drag; with one, it stays a click until the pointer travels.
        if (threshold <= 0) {
            event.preventDefault();
            startDrag(event.pointerId);
        }
    }

    function move(event) {
        if (pressIndex === -1) {
            return;
        }

        const heldOffset = { x: event.pageX - grabX, y: event.pageY - grabY };

        store.set({ heldOffset });

        if (!started) {
            if (Math.hypot(heldOffset.x, heldOffset.y) <= threshold) {
                return;
            }
            startDrag(event.pointerId);
        }

        placeHeld();

        const from = store.get().heldIndex;
        const to = slotAt(slots, event.pageX, event.pageY);

        if (to === -1 || to === from) {
            return;
        }

        list.set(moveItem(list.get(), from, to));
        store.set({ heldIndex: to });
        pressIndex = to;

        // The tile must stay under the pointer, so the offset loses the distance its slot
        // just travelled — otherwise it would jump a whole slot on every swap.
        if (slots[from] && slots[to]) {
            grabX += slots[to].left - slots[from].left;
            grabY += slots[to].top - slots[from].top;
            store.set({ heldOffset: { x: event.pageX - grabX, y: event.pageY - grabY } });
        }

        afterRender(placeHeld);
    }

    // Set to zero only once the held style, and with it `transition: none`, is gone — so it glides.
    function releaseTile(index) {
        afterRender(() => {
            const tile = tileAt(index);
            tile?.style.setProperty('translate', '0px 0px');
            clearTimeout(releaseTimer);
            releaseTimer = setTimeout(() => tile?.style.removeProperty('translate'), SETTLE_MS);
        });
    }

    function drop(event) {
        if (pressIndex === -1) {
            return;
        }

        pressIndex = -1;
        store.set({ heldOffset: { x: 0, y: 0 } });
        slots = [];

        if (!started) {
            return;
        }

        started = false;

        // Let it glide the last stretch into its slot instead of blinking there.
        const { heldIndex } = store.get();

        store.set({ settleIndex: heldIndex, settling: true });
        releaseTile(heldIndex);
        store.set({ heldIndex: -1 });

        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => store.set({ settling: false, settleIndex: -1 }), SETTLE_MS);

        if (event && container()?.hasPointerCapture?.(event.pointerId)) {
            container().releasePointerCapture(event.pointerId);
        }

        onReorder?.(list.get());
    }

    function cancel() {
        const { heldIndex, settleIndex } = store.get();

        clearTimeout(settleTimer);
        clearTimeout(releaseTimer);
        tileAt(heldIndex)?.style.removeProperty('translate');
        tileAt(settleIndex)?.style.removeProperty('translate');
        store.set({ heldIndex: -1, heldOffset: { x: 0, y: 0 }, settling: false, settleIndex: -1 });
        pressIndex = -1;
        started = false;
        slots = [];
    }

    /** Whether the last press became a drag; reading it resets it, so the click ending a drag can be ignored. */
    function wasDragged() {
        const dragged = lastPressDragged;
        lastPressDragged = false;

        return dragged;
    }

    /**
     * The held tile is lifted with `scale` rather than with `transform`, because a list
     * animation owns `transform` — kept apart, the two compose instead of overwriting each
     * other. Its `translate` is written onto the element directly, see `placeHeld()`.
     *
     * The held one also loses its transition: the offset is rewritten on every pointer event,
     * so a duration on `translate` would restart the animation each time and the tile would
     * crawl after the pointer.
     */
    function styleFor(index) {
        if (held(index)) {
            return { scale: '1.03', zIndex: 20, transition: 'none' };
        }

        if (settlingAt(index)) {
            return { scale: '1', zIndex: 20 };
        }

        return {};
    }

    function held(index) {
        return index === store.get().heldIndex;
    }

    function settlingAt(index) {
        const { settling, settleIndex } = store.get();

        return settling && index === settleIndex;
    }

    function destroy() {
        clearTimeout(settleTimer);
        clearTimeout(releaseTimer);
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy, grab, move, drop, cancel, styleFor, held, settlingAt, measureSlots, wasDragged };
}
