import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { overlayZIndex, registerOverlay, subscribeOverlayStack, unregisterOverlay } from './overlayStack.js';
import { createScrollHold } from './scrollHold.js';

const DISMISS_RATIO = 0.25;
const DISMISS_VELOCITY = 0.5;
const DRAG_THRESHOLD = 6;
const RESTING_LAYER = 70;

export function sheetDragDismisses({ offset, height, elapsed }) {
    const velocity = offset / Math.max(1, elapsed);

    return offset > height * DISMISS_RATIO || velocity > DISMISS_VELOCITY;
}

/**
 * The behaviour of a sheet rising from the bottom edge or sliding in from the right, free of
 * any framework.
 *
 * `read` returns the current settings: `open`, `side` and `handleOnly`. `emit` reports `close`
 * when the sheet asks to close. `elements` returns the rendered `panel` and `body`. The host
 * calls `sync()` whenever a setting behind `observed()` changes, once at the start too, and
 * `left` once the closed sheet has gone from the page.
 *
 * @param {{read: () => object, emit: (name: string) => void, elements?: {panel?: () => HTMLElement|null, body?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createSheet({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ offset: 0, dragging: false, bodyDrags: false, overlayId: null });
    const holdPageScroll = createScrollHold();

    let start = null;
    let returnFocusTo = null;

    function panel() {
        return elements.panel?.() ?? null;
    }

    function fromRight() {
        return read().side === 'right';
    }

    function view() {
        const { offset, dragging, bodyDrags, overlayId } = store.get();
        const layer = overlayId !== null ? overlayZIndex(overlayId) : RESTING_LAYER;

        return {
            fromRight: fromRight(),
            layer,
            dragging,
            bodyDrags,
            panelStyle: {
                zIndex: layer,
                transform: offset > 0 ? `translateY(${offset}px)` : undefined,
                transition: dragging ? 'none' : undefined,
            },
        };
    }

    function measureBody() {
        const element = elements.body?.() ?? null;
        store.set({ bodyDrags: !fromRight() && !read().handleOnly && Boolean(element) && element.scrollHeight <= element.clientHeight });
    }

    function pointerDown(event, fromBody) {
        if (event.button !== 0 || fromRight() || (fromBody && !store.get().bodyDrags)) {
            return;
        }
        start = { y: event.clientY, time: event.timeStamp, pointer: event.pointerId, moved: false };
    }

    function pointerMove(event) {
        if (!start || event.pointerId !== start.pointer) {
            return;
        }
        const distance = event.clientY - start.y;
        if (!start.moved && Math.abs(distance) < DRAG_THRESHOLD) {
            return;
        }
        if (!start.moved) {
            start.moved = true;
            store.set({ dragging: true });
            panel()?.setPointerCapture?.(event.pointerId);
        }
        store.set({ offset: Math.max(0, distance) });
    }

    function pointerUp(event) {
        if (!start || event.pointerId !== start.pointer) {
            return;
        }
        const moved = start.moved;
        const elapsed = event.timeStamp - start.time;
        const { offset } = store.get();
        const height = panel()?.offsetHeight ?? 1;
        start = null;
        store.set({ dragging: false });
        if (!moved) {
            return;
        }
        panel()?.releasePointerCapture?.(event.pointerId);
        if (sheetDragDismisses({ offset, height, elapsed })) {
            emit('close');
            return;
        }
        store.set({ offset: 0 });
    }

    function clickCapture(event) {
        const { offset, dragging } = store.get();
        if (offset > 0 || dragging) {
            event.stopPropagation();
            event.preventDefault();
        }
    }

    function keydown(event) {
        if (event.key === 'Escape') {
            event.stopPropagation();
            emit('close');
        }
    }

    function openChanged(open) {
        if (typeof document === 'undefined') {
            return;
        }
        holdPageScroll(open);
        if (!open) {
            returnFocusTo?.focus?.();
            returnFocusTo = null;
            return;
        }
        dropOverlay();
        store.set({ offset: 0, overlayId: registerOverlay() });
        returnFocusTo = document.activeElement;
        afterRender(() => {
            measureBody();
            panel()?.focus?.({ preventScroll: true });
        });
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, openChanged, { immediate: true });

    function dropOverlay() {
        const { overlayId } = store.get();

        if (overlayId === null) {
            return;
        }

        unregisterOverlay(overlayId);
        store.set({ overlayId: null });
    }

    function left() {
        if (read().open) {
            return;
        }

        store.set({ offset: 0 });
        dropOverlay();
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), subscribeOverlayStack(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function destroy() {
        holdPageScroll(false);
        returnFocusTo = null;
        dropOverlay();
    }

    return { view, subscribe, destroy, observed: reactions.observed, sync: reactions.sync, pointerDown, pointerMove, pointerUp, clickCapture, keydown, left };
}
