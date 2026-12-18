export function menuItemRole(settings, inMenu) {
    if (settings.checked === null) {
        return inMenu ? 'menuitem' : undefined;
    }

    return settings.multiple ? 'menuitemcheckbox' : 'menuitemradio';
}

export function menuItemStaysOpen(settings) {
    return settings.keepOpen || (settings.checked !== null && settings.multiple);
}

/**
 * The behaviour of one entry of a menu, free of any framework.
 *
 * `level` is the menu level the entry sits in, null outside a menu. `read` returns the current
 * settings: `disabled`, `checked`, `multiple` and `keepOpen`. `emit` reports the `click` of an
 * entry that is not disabled. `elements` returns the rendered `root`.
 *
 * @param {{level: object|null, read: () => object, emit: (name: string, event: Event) => void, elements?: {root?: () => HTMLElement|null}}} host
 */
export function createMenuItem({ level, read, emit, elements = {} }) {
    function view() {
        const settings = read();

        return {
            isChoice: settings.checked !== null,
            role: menuItemRole(settings, Boolean(level)),
            staysOpen: menuItemStaysOpen(settings),
        };
    }

    function activate(event) {
        if (read().disabled) {
            event.preventDefault();

            return;
        }

        emit('click', event);

        if (level && !menuItemStaysOpen(read())) {
            level.root.closeAll();
        }
    }

    function pointerEnter() {
        if (!level) {
            return;
        }

        const node = elements.root?.();

        level.pointerEnteredItem(node);

        if (!read().disabled) {
            node?.focus({ preventScroll: true });
        }
    }

    function pointerLeave() {
        const node = elements.root?.();

        if (level && document.activeElement === node) {
            node.closest('[role="menu"]')?.focus({ preventScroll: true });
        }
    }

    return { view, subscribe: () => () => {}, activate, pointerEnter, pointerLeave };
}
