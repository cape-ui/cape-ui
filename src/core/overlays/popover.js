import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { isTopOverlay, overlayZIndex, registerOverlay, subscribeOverlayStack, unregisterOverlay } from './overlayStack.js';
import { placePopover } from './popoverPlacement.js';

// A teleported panel leaves the region that set its anchor's shape, so it takes the radius tokens along.
const RADIUS_TOKENS = ['--radius-cape-control', '--radius-cape-menu', '--radius-cape-card'];

/**
 * Hidden by opacity rather than `visibility`, because a panel that is not visible cannot take
 * focus — a picker focusing its search field on the tick it opens would silently lose it.
 */
const UNPLACED_STYLE = { opacity: '0', pointerEvents: 'none' };

function radiusOf(el) {
    const computed = getComputedStyle(el);

    return Object.fromEntries(RADIUS_TOKENS.map((token) => [token, computed.getPropertyValue(token).trim()]).filter(([, value]) => value));
}

/**
 * The behaviour of a panel floating beside an anchor, free of any framework.
 *
 * `read` returns the current settings: `open`, `width`, `offset`, `side`, `align`, `flip`,
 * `margin` and `zIndex`. `emit` reports `close` when the panel asks to close. `elements` returns the
 * rendered `anchor` and `panel`. The host calls `sync()` whenever a setting behind `observed()`
 * changes, once at the start too.
 *
 * @param {{read: () => object, emit: (name: string) => void, elements?: {anchor?: () => Element|{getBoundingClientRect: () => DOMRect}|null, panel?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createPopover({ read, emit, elements = {}, afterRender = deferred }) {
    /** `placed` is set once the panel has been measured, so the first frame is not spent in the wrong place. */
    const store = createStore({ style: {}, radius: {}, placed: false, overlayId: null });

    function layer() {
        const { overlayId } = store.get();
        const { zIndex } = read();

        return overlayId === null ? zIndex : Math.max(zIndex, overlayZIndex(overlayId));
    }

    function view() {
        const state = store.get();
        const level = layer();

        return {
            layer: level,
            placed: state.placed,
            panelStyle: { ...state.radius, ...state.style, zIndex: level + 1, ...(state.placed ? {} : UNPLACED_STYLE) },
        };
    }

    function releaseOverlay() {
        const { overlayId } = store.get();

        if (overlayId !== null) {
            unregisterOverlay(overlayId);
            store.set({ overlayId: null });
        }
    }

    /** Recomputed while open, because the page underneath can still scroll and resize. */
    function position() {
        const el = elements.anchor?.();

        if (!el?.getBoundingClientRect) {
            return;
        }

        if (!store.get().placed && typeof Element !== 'undefined' && el instanceof Element) {
            store.set({ radius: radiusOf(el) });
        }

        const settings = read();
        const panel = elements.panel?.();
        const height = panel?.offsetHeight ?? 0;
        const width = settings.width ?? panel?.offsetWidth ?? 0;
        const at = placePopover(el.getBoundingClientRect(), { width, height }, { width: window.innerWidth, height: window.innerHeight }, settings);

        store.set({
            style: {
                top: `${at.top}px`,
                left: `${at.left}px`,
                ...(settings.width === null ? {} : { width: `${settings.width}px` }),
            },
        });

        if (height > 0) {
            store.set({ placed: true });
        }
    }

    // Listened for on the window, because focus usually stays on the trigger or the page and never enters the panel.
    function closeOnEscape(event) {
        const { overlayId } = store.get();

        if (event.key === 'Escape' && overlayId !== null && isTopOverlay(overlayId)) {
            event.stopPropagation();
            emit('close');
        }
    }

    function stopListening() {
        if (typeof window === 'undefined') {
            return;
        }

        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
        window.removeEventListener('keydown', closeOnEscape, true);
    }

    function openChanged(isOpen) {
        if (!isOpen) {
            store.set({ placed: false });
            releaseOverlay();
            stopListening();

            return;
        }

        store.set({ overlayId: registerOverlay() });
        position();
        afterRender(position);

        if (typeof window === 'undefined') {
            return;
        }

        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
        window.addEventListener('keydown', closeOnEscape, true);
    }

    function widthChanged() {
        if (read().open) {
            position();
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, openChanged, { immediate: true });
    reactions.onSetting(() => read().width, widthChanged);

    function subscribe(listener) {
        const stops = [store.subscribe(listener), subscribeOverlayStack(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function destroy() {
        releaseOverlay();
        stopListening();
    }

    return { view, subscribe, destroy, observed: reactions.observed, sync: reactions.sync, position };
}
