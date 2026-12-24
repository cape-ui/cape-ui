import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { isKeyboardFocus, trackInputModality } from './inputModality.js';
import { placeTooltip, tooltipArrowStyle } from './tooltipPlacement.js';

function hasArea(element) {
    const box = element.getBoundingClientRect();
    return box.width > 0 || box.height > 0;
}

function firstWithArea(element) {
    if (hasArea(element)) {
        return element;
    }
    for (const child of element.children) {
        const found = firstWithArea(child);
        if (found) {
            return found;
        }
    }
    return null;
}

// Wrappers such as a menu's `display: contents` root take no space; measuring one would put the tip in the window's corner.
function measuredIn(trigger) {
    return firstWithArea(trigger.children.length === 1 ? trigger.firstElementChild : trigger);
}

/**
 * The behaviour of a tooltip, free of any framework.
 *
 * `read` returns the current settings: `text`, `placement` and `delay`. `elements` returns the
 * rendered `trigger` and `tip`, and `anchor` where the tip stands beside another element than the one
 * found in the trigger. The host calls `sync()` whenever a setting behind `observed()` changes.
 *
 * @param {{read: () => object, elements?: {trigger?: () => HTMLElement|null, anchor?: () => HTMLElement|null, tip?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createTooltip({ read, elements = {}, afterRender = deferred }) {
    // `ready` is set on first show, so a provided target that is still rendering when the tooltip mounts exists by then.
    const store = createStore({ visible: false, ready: false, coords: { top: 0, left: 0 }, arrow: { side: 'top', offset: 0 } });

    let showTimer = null;
    let openedBy = null;
    let pressed = false;
    let domObserver = null;

    function anchorOf(trigger) {
        const anchor = elements.anchor?.();

        return anchor && hasArea(anchor) ? anchor : measuredIn(trigger);
    }

    function view() {
        const state = store.get();
        const open = state.visible && Boolean(read().text);

        return {
            open,
            ready: state.ready,
            state: open ? 'open' : 'closed',
            side: state.arrow.side,
            tipStyle: { top: `${state.coords.top}px`, left: `${state.coords.left}px` },
            arrowStyle: tooltipArrowStyle(state.arrow),
        };
    }

    function reposition() {
        const trigger = elements.trigger?.();
        const tip = elements.tip?.();
        if (!trigger || !tip) {
            return;
        }

        // Anchored to the trigger, not to the pointer: the tip belongs to the element, sits
        // beside it and stays put while the pointer moves within it.
        //
        // Measured on the wrapped element rather than the wrapper. For an ordinary child the
        // two boxes coincide, but one that is absolutely positioned leaves the wrapper behind
        // as an empty box somewhere else entirely — and the tip would follow that box.
        const anchor = anchorOf(trigger);
        if (!anchor) {
            hide();
            return;
        }
        const { top, left, arrow } = placeTooltip(
            anchor.getBoundingClientRect(),
            tip.getBoundingClientRect(),
            { width: window.innerWidth, height: window.innerHeight },
            read().placement,
        );

        store.set({ coords: { top, left }, arrow });
    }

    function bindViewportListeners() {
        window.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        document.addEventListener('pointermove', hideWhenPointerLeft, true);
        domObserver = new MutationObserver(followTrigger);
        domObserver.observe(document.body, { childList: true, subtree: true });
    }

    function unbindViewportListeners() {
        window.removeEventListener('scroll', reposition, true);
        window.removeEventListener('resize', reposition);
        document.removeEventListener('pointermove', hideWhenPointerLeft, true);
        domObserver?.disconnect();
        domObserver = null;
    }

    /** A trigger that leaves the DOM never fires mouseleave; one that is moved keeps its tip beside it. */
    function followTrigger() {
        if (!elements.trigger?.()?.isConnected) {
            hide();
            return;
        }
        reposition();
    }

    /** A trigger moved away from under a resting pointer never fires mouseleave either. */
    function hideWhenPointerLeft(event) {
        if (openedBy === 'hover' && !event.composedPath().includes(elements.trigger?.())) {
            hide();
        }
    }

    function hideOnEscape(event) {
        if (event.key === 'Escape') {
            hide();
        }
    }

    function reveal() {
        const trigger = elements.trigger?.();
        if (!trigger || !anchorOf(trigger)) {
            return;
        }
        const wasVisible = store.get().visible;
        store.set({ visible: true });
        if (wasVisible) {
            return;
        }
        afterRender(() => {
            reposition();
            bindViewportListeners();
        });
    }

    function show(source) {
        if (!read().text) {
            return;
        }
        clearTimeout(showTimer);
        store.set({ ready: true });
        openedBy = source;
        document.addEventListener('keydown', hideOnEscape, true);
        showTimer = setTimeout(reveal, read().delay);
    }

    function hide() {
        clearTimeout(showTimer);
        openedBy = null;
        store.set({ visible: false });
        if (typeof document === 'undefined') {
            return;
        }
        document.removeEventListener('keydown', hideOnEscape, true);
        unbindViewportListeners();
    }

    function mouseEnter() {
        if (!pressed) {
            show('hover');
        }
    }

    function mouseLeave() {
        pressed = false;
        if (openedBy !== 'focus') {
            hide();
        }
    }

    function focusIn(event) {
        if (isKeyboardFocus(event.target)) {
            show('focus');
        }
    }

    function focusOut() {
        if (openedBy !== 'hover') {
            hide();
        }
    }

    // Touch fires its compatibility mouseenter after pointerdown; the flag keeps that from reopening the tip.
    function pointerDown() {
        pressed = true;
        hide();
    }

    function textChanged(text) {
        if (!text) {
            hide();
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().text, textChanged);

    return { view, subscribe: store.subscribe, mount: trackInputModality, destroy: hide, observed: reactions.observed, sync: reactions.sync, mouseEnter, mouseLeave, focusIn, focusOut, pointerDown };
}
