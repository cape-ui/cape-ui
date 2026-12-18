import { adjacentTabbable, createMenuNavigation } from '../behaviour/menuNavigation.js';
import { observeWidth, resolveMenuWidth } from '../selects/menuWidth.js';
import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { createMenuLevel } from './menuLevel.js';

const LONG_PRESS = 500;
const LONG_PRESS_TOLERANCE = 10;

const TRIGGER_SELECTOR = 'button, a[href], input, [tabindex]:not([tabindex="-1"])';

export function menuPanelStyle(settings) {
    return {
        ...(settings.maxHeight ? { maxHeight: `${settings.maxHeight}px` } : {}),
        ...(settings.width === 'content' ? { minWidth: settings.minWidth ? `${settings.minWidth}px` : undefined, maxWidth: 'calc(100vw - 16px)' } : {}),
    };
}

export function pressMovedTooFar(start, event) {
    return Math.hypot(event.clientX - start.x, event.clientY - start.y) > LONG_PRESS_TOLERANCE;
}

/**
 * The behaviour of a menu opened from a trigger or from a right-click, free of any framework.
 *
 * `id` names the menu in the page. `read` returns the current settings: `width`, `minWidth`,
 * `maxHeight`, `align`, `trigger`, `label`, `open` and `disabled`. `emit` reports
 * `update:open` with each change of whether the menu is open. `elements` returns the rendered `anchor` and `panel`, and the
 * `popover` whose `position()` moves the panel. The host calls `sync()` whenever a setting
 * behind `observed()` changes and `syncTrigger` after each time it has drawn.
 *
 * @param {{id: string, read: () => object, emit: (name: string, open: boolean) => void, elements?: {anchor?: () => HTMLElement|null, panel?: () => HTMLElement|null, popover?: () => {position: () => void}|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createMenu({ id, read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, point: null, triggerId: null, triggerWidth: 0 });
    const navigation = createMenuNavigation(() => elements.panel?.() ?? null);
    const level = createMenuLevel({ id, closeAll: close, tabOut });

    let focusIntent = null;
    let returnFocusTo = null;
    let stopObserving = null;
    let pressTimer = null;
    let pressStart = null;
    let openedByPress = false;

    function isContext() {
        return read().trigger === 'context';
    }

    function view() {
        const settings = read();
        const state = store.get();
        const context = settings.trigger === 'context';

        return {
            open: state.open,
            state: state.open ? 'open' : 'closed',
            isContext: context,
            anchor: state.point ?? elements.anchor?.() ?? null,
            width: resolveMenuWidth({ menuWidth: settings.width, menuMinWidth: settings.minWidth, variant: 'field' }, state.triggerWidth),
            align: settings.align ?? (context ? 'start' : null),
            labelledBy: settings.label || context ? undefined : state.triggerId,
            panelStyle: menuPanelStyle(settings),
        };
    }

    function triggerElement() {
        return elements.anchor?.()?.querySelector(TRIGGER_SELECTOR) ?? null;
    }

    function syncTrigger() {
        if (isContext()) {
            return;
        }

        const el = triggerElement();

        if (!el) {
            return;
        }

        const { open } = store.get();

        el.id ||= `${id}-trigger`;
        store.set({ triggerId: el.id });
        el.setAttribute('aria-haspopup', 'menu');
        el.setAttribute('aria-expanded', String(open));

        if (open) {
            el.setAttribute('aria-controls', id);
        } else {
            el.removeAttribute('aria-controls');
        }
    }

    function watchTriggerWidth(isOpen) {
        const anchor = elements.anchor?.();

        stopObserving?.();
        stopObserving = isOpen && anchor ? observeWidth(anchor, (triggerWidth) => store.set({ triggerWidth })) : null;
    }

    function returnFocus() {
        if (document.activeElement?.closest(`[data-cape-menu="${CSS.escape(id)}"]`)) {
            returnFocusTo?.focus({ preventScroll: true });
        }
    }

    function focusOpened() {
        const intent = focusIntent;

        focusIntent = null;

        if (intent === 'last') {
            navigation.focusLast();
        } else if (intent === 'first') {
            navigation.focusChecked() || navigation.focusFirst();
        } else {
            elements.panel?.()?.focus({ preventScroll: true });
            navigation.revealChecked();
        }
    }

    function setOpen(isOpen) {
        if (store.get().open === isOpen) {
            return;
        }

        store.set({ open: isOpen });
        watchTriggerWidth(isOpen);

        if (!isOpen) {
            returnFocus();
            store.set({ point: null });
            focusIntent = null;
        }

        emit('update:open', isOpen);

        afterRender(() => {
            syncTrigger();

            if (isOpen && store.get().open) {
                focusOpened();
            }
        });
    }

    function show(intent = null) {
        if (read().disabled) {
            return;
        }

        focusIntent = intent;
        returnFocusTo = isContext() ? document.activeElement : triggerElement();
        setOpen(true);
    }

    function close() {
        setOpen(false);
    }

    function toggle() {
        if (store.get().open) {
            close();

            return;
        }

        show(focusIntent);
    }

    function triggerKeydown(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            show(event.key === 'ArrowUp' ? 'last' : 'first');
        } else if (event.key === 'Enter' || event.key === ' ') {
            focusIntent = 'first';
        }
    }

    function openAt(event) {
        const fromKeyboard = event.clientX === 0 && event.clientY === 0;
        const target = event.currentTarget instanceof Element ? event.currentTarget : event.target;

        store.set({
            point: fromKeyboard && target?.getBoundingClientRect
                ? target
                : { getBoundingClientRect: () => new DOMRect(event.clientX, event.clientY, 0, 0) },
        });

        if (store.get().open) {
            afterRender(() => elements.popover?.()?.position());

            return;
        }

        show(fromKeyboard ? 'first' : null);
    }

    function cancelPress() {
        clearTimeout(pressTimer);
        pressTimer = null;
        pressStart = null;
    }

    function pointerDown(event) {
        if (event.pointerType !== 'touch' || read().disabled) {
            return;
        }

        cancelPress();
        openedByPress = false;
        pressStart = { x: event.clientX, y: event.clientY };
        pressTimer = setTimeout(() => {
            openedByPress = true;
            openAt(event);
        }, LONG_PRESS);
    }

    function pointerMove(event) {
        if (pressStart && pressMovedTooFar(pressStart, event)) {
            cancelPress();
        }
    }

    function contextMenu(event) {
        if (read().disabled) {
            return;
        }

        event.preventDefault();
        cancelPress();

        if (openedByPress) {
            openedByPress = false;

            return;
        }

        openAt(event);
    }

    function tabOut(backwards) {
        const target = adjacentTabbable(returnFocusTo, backwards ? -1 : 1) ?? returnFocusTo;

        target?.focus();
        close();
    }

    function panelKeydown(event) {
        if (event.key === 'Tab') {
            event.preventDefault();
            tabOut(event.shiftKey);

            return;
        }

        navigation.onKeydown(event);
    }

    function openChanged(wanted) {
        if (wanted === null || wanted === store.get().open) {
            return;
        }

        if (!wanted) {
            close();
        } else if (!isContext()) {
            show('first');
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, openChanged);

    function mount() {
        syncTrigger();

        if (read().open && !isContext()) {
            show();
        }
    }

    function destroy() {
        cancelPress();
        navigation.destroy();
        stopObserving?.();
        stopObserving = null;
    }

    return {
        view,
        subscribe: store.subscribe,
        mount,
        destroy,
        observed: reactions.observed,
        sync: reactions.sync,
        level,
        syncTrigger,
        show,
        close,
        toggle,
        openAt,
        triggerKeydown,
        panelKeydown,
        pointerDown,
        pointerMove,
        cancelPress,
        contextMenu,
    };
}
