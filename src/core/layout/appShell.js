import { lockPageScroll, unlockPageScroll } from '../behaviour/scrollLock.js';
import { overlayZIndex, registerOverlay, subscribeOverlayStack, unregisterOverlay } from '../overlays/overlayStack.js';
import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

const WIDE_SCREEN = '(min-width: 64rem)';
const RESTING_LAYER = 70;

/**
 * The navigation drawer of a page frame on small screens. `read` returns `navigationOpen`;
 * `elements.drawer` is the drawer once drawn. While open, the drawer takes its place among the
 * overlays of the page, and `view().layer` is where it stands.
 *
 * @param {{read: () => object, emit: (name: string, value: boolean) => void, elements?: {drawer?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createAppShell({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: read().navigationOpen, overlayId: null });

    let active = false;
    let returnFocusTo = null;
    let wideScreen = null;

    function view() {
        const state = store.get();

        return { ...state, layer: state.overlayId !== null ? overlayZIndex(state.overlayId) : RESTING_LAYER };
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), subscribeOverlayStack(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function onKeydown(event) {
        if (event.key === 'Escape') {
            event.stopPropagation();
            setOpen(false);
        }
    }

    function apply(value) {
        if (typeof window === 'undefined' || value === active) {
            return;
        }

        active = value;

        if (!value) {
            unlockPageScroll();
            document.removeEventListener('keydown', onKeydown, true);
            returnFocusTo?.focus?.({ preventScroll: true });
            returnFocusTo = null;

            return;
        }

        lockPageScroll();
        document.addEventListener('keydown', onKeydown, true);

        if (store.get().overlayId === null) {
            store.set({ overlayId: registerOverlay() });
        }

        returnFocusTo = document.activeElement;
        afterRender(() => elements.drawer?.()?.focus?.({ preventScroll: true }));
    }

    function setOpen(value) {
        store.set({ open: value });
        emit('update:navigationOpen', value);
        apply(value);
    }

    function navigationChanged(value) {
        store.set({ open: value });
        apply(value);
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().navigationOpen, navigationChanged);

    function closeOnWideScreen(event) {
        if (event.matches && store.get().open) {
            setOpen(false);
        }
    }

    function dropOverlay() {
        const { overlayId } = store.get();

        if (overlayId !== null) {
            unregisterOverlay(overlayId);
            store.set({ overlayId: null });
        }
    }

    function releaseOverlay() {
        if (!store.get().open) {
            dropOverlay();
        }
    }

    function mount() {
        wideScreen = window.matchMedia(WIDE_SCREEN);
        wideScreen.addEventListener('change', closeOnWideScreen);

        if (store.get().open && wideScreen.matches) {
            setOpen(false);

            return;
        }

        apply(store.get().open);
    }

    function destroy() {
        wideScreen?.removeEventListener('change', closeOnWideScreen);
        apply(false);
        returnFocusTo = null;
        dropOverlay();
    }

    return { view, subscribe, mount, destroy, observed: reactions.observed, sync: reactions.sync, setOpen, releaseOverlay };
}
