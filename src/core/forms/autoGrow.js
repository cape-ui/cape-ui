function pixels(value) {
    return Number.parseFloat(value);
}

/**
 * Sets the height of a text area to its text, up to `maxRows` lines; beyond that it scrolls.
 * `settings` needs `autoresize` and `maxRows`.
 */
export function growToText(element, settings) {
    if (!settings.autoresize || !element) {
        return;
    }

    const style = getComputedStyle(element);
    const line = pixels(style.lineHeight) || 20;
    const borders = pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
    const padding = pixels(style.paddingTop) + pixels(style.paddingBottom);
    const ceiling = settings.maxRows ? settings.maxRows * line + padding + borders : Infinity;

    element.style.height = 'auto';
    const wanted = element.scrollHeight + borders;
    element.style.height = `${Math.min(wanted, ceiling)}px`;
    element.style.overflowY = wanted > ceiling ? 'auto' : 'hidden';
}

export function limitRows(rows, maxRows) {
    return maxRows > 0 ? Math.min(rows, maxRows) : rows;
}

export function fitRows(element, maxRows) {
    if (!element) {
        return;
    }
    // An empty field is one row; measuring it would force a layout of the whole page, which is costly while a view opens.
    if (element.value === '') {
        if (element.rows !== 1) {
            element.rows = 1;
        }

        return;
    }

    const style = getComputedStyle(element);
    const lineHeight = pixels(style.lineHeight);
    const padding = pixels(style.paddingTop) + pixels(style.paddingBottom);
    const overflow = element.style.overflow;
    element.rows = 1;
    element.style.overflow = 'hidden';
    const rows = Math.max(1, Math.round((element.scrollHeight - padding) / lineHeight));
    element.rows = limitRows(rows, maxRows);
    element.style.overflow = overflow;
}
