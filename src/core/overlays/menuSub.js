import { createMenuNavigation } from '../behaviour/menuNavigation.js';
import { createStore, deferred } from '../state/store.js';
import { createMenuLevel } from './menuLevel.js';

/**
 * The behaviour of an entry that opens a submenu, free of any framework.
 *
 * `parent` is the menu level the entry sits in. `read` returns the current settings; only
 * `disabled` is used. `elements` returns the rendered `wrapper`, the `item` that opens the
 * submenu and the `panel` of the submenu.
 *
 * @param {{parent: object, read: () => object, elements?: {wrapper?: () => HTMLElement|null, item?: () => HTMLElement|null, panel?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createMenuSub({ parent, read, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false });
    const level = createMenuLevel(parent.root);
    const navigation = createMenuNavigation(() => elements.panel?.() ?? null);
    const handle = { el: null, close };

    let focusFirst = false;

    function view() {
        const { open } = store.get();

        return { open, state: open ? 'open' : 'closed' };
    }

    function returnFocus() {
        const active = document.activeElement;
        const inMenu = active?.closest(`[data-cape-menu="${CSS.escape(parent.root.id)}"]`);
        const inParentPanel = elements.wrapper?.()?.closest('[role="menu"]')?.contains(active);

        if (inMenu && !inParentPanel) {
            elements.item?.()?.focus({ preventScroll: true });
        }
    }

    function setOpen(isOpen) {
        if (store.get().open === isOpen) {
            return;
        }

        store.set({ open: isOpen });

        if (!isOpen) {
            parent.subClosed(handle);
            returnFocus();
        }

        afterRender(() => {
            if (isOpen && store.get().open && focusFirst) {
                navigation.focusChecked() || navigation.focusFirst();
            }

            focusFirst = false;
        });
    }

    function show(fromKeyboard) {
        if (read().disabled) {
            return;
        }

        if (store.get().open && fromKeyboard) {
            navigation.focusChecked() || navigation.focusFirst();

            return;
        }

        focusFirst = fromKeyboard;
        parent.openSub(handle);
        setOpen(true);
    }

    function close() {
        setOpen(false);
    }

    function itemKeydown(event) {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            show(true);
        }
    }

    function panelKeydown(event) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            close();
        } else if (event.key === 'Tab') {
            event.preventDefault();
            parent.root.tabOut(event.shiftKey);
        } else {
            navigation.onKeydown(event);
        }
    }

    function mount() {
        handle.el = elements.wrapper?.() ?? null;
    }

    function destroy() {
        parent.subClosed(handle);
        navigation.destroy();
    }

    return { view, subscribe: store.subscribe, mount, destroy, level, show, close, itemKeydown, panelKeydown };
}
