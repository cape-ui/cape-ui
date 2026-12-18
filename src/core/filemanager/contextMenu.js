export const MENU_WIDTH = 272;

export function menuAnchor(position) {
    if (!position) {
        return null;
    }

    // As wide as the menu, so every placement rule of the popover lands the menu's left edge on the pointer.
    return { getBoundingClientRect: () => new DOMRect(position.alignRight ? position.x - MENU_WIDTH : position.x, position.y, MENU_WIDTH, 0) };
}

export function runEntry(entry, close) {
    close();
    entry.action();
}
