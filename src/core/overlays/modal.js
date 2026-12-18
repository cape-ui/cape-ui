import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { focusablesIn, keepTabInside } from './focusTrap.js';
import { overlayZIndex, registerOverlay, subscribeOverlayStack, unregisterOverlay } from './overlayStack.js';
import { createScrollHold } from './scrollHold.js';

/** Fills the screen: the panel takes the height it is given rather than its content's. */
export function modalFills(size) {
    return size === 'xl' || size === 'full';
}

export function modalPinsToTop({ align, fills, tall }) {
    return !fills && (align === 'top' || (align === 'auto' && !tall));
}

/**
 * The behaviour of a modal, free of any framework.
 *
 * `read` returns the current settings: `open`, `closable`, `closeOnBackdrop` and
 * `closeOnEscape`. `emit` reports `close` when the modal asks to close. `elements` returns the
 * rendered `panel`. The host calls `sync()` whenever a setting behind `observed()` changes, once
 * at the start too, and `left` once the closed modal has gone from the page.
 *
 * @param {{read: () => object, emit: (name: string) => void, elements?: {panel?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createModal({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ tall: false, overlayId: null });
    const holdPageScroll = createScrollHold();

    // Where focus came from, so closing puts it back on the control that opened the modal.
    let returnFocusTo = null;
    let heightObserver = null;

    // A drag that starts in the panel and ends outside fires its click on the overlay, so the press has to have started there too.
    let pressedOnBackdrop = false;

    function panel() {
        return elements.panel?.() ?? null;
    }

    function view() {
        const { tall, overlayId } = store.get();

        return {
            tall,
            overlayStyle: overlayId !== null ? { zIndex: overlayZIndex(overlayId) } : {},
        };
    }

    // A short panel sits near the top so it grows downwards instead of jumping; once it passes half the window, centring keeps it off the bottom edge.
    function measure() {
        store.set({ tall: (panel()?.offsetHeight ?? 0) > window.innerHeight * 0.5 });
    }

    function watchHeight(watching) {
        if (typeof window === 'undefined') {
            return;
        }

        heightObserver?.disconnect();
        heightObserver = null;
        window.removeEventListener('resize', measure);

        if (watching && panel() && typeof ResizeObserver !== 'undefined') {
            heightObserver = new ResizeObserver(measure);
            heightObserver.observe(panel());
            window.addEventListener('resize', measure);
        }
    }

    function close() {
        if (read().closable) {
            emit('close');
        }
    }

    function backdrop() {
        if (read().closeOnBackdrop) {
            close();
        }
    }

    function backdropPointerdown(event) {
        pressedOnBackdrop = event.target === event.currentTarget;
    }

    function backdropClick(event) {
        if (pressedOnBackdrop && event.target === event.currentTarget) {
            backdrop();
        }

        pressedOnBackdrop = false;
    }

    function keydown(event) {
        if (event.key === 'Escape' && read().closeOnEscape) {
            event.stopPropagation();
            close();
            return;
        }

        if (event.key !== 'Tab') {
            return;
        }

        // Tab must not walk out into the page behind: the modal owns the keyboard while it is open.
        keepTabInside(event, panel());
    }

    function openChanged(open) {
        if (typeof document === 'undefined') {
            return;
        }

        holdPageScroll(open);

        if (!open) {
            watchHeight(false);
            returnFocusTo?.focus?.();
            returnFocusTo = null;
            return;
        }

        dropOverlay();
        store.set({ overlayId: registerOverlay() });

        returnFocusTo = document.activeElement;
        afterRender(() => {
            measure();
            watchHeight(true);
            (focusablesIn(panel())[0] ?? panel())?.focus?.();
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
        if (!read().open) {
            dropOverlay();
        }
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), subscribeOverlayStack(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function destroy() {
        watchHeight(false);
        holdPageScroll(false);
        returnFocusTo = null;
        dropOverlay();
    }

    return { view, subscribe, destroy, observed: reactions.observed, sync: reactions.sync, close, backdropPointerdown, backdropClick, keydown, left };
}
