export const FILTER_MIN_WIDTH = 288;

/**
 * The width of a select's list. `settings` needs `menuWidth`, `menuMinWidth` and `variant`;
 * null lets the list take the width of its content.
 */
export function resolveMenuWidth(settings, triggerWidth) {
    if (settings.menuWidth === 'content') {
        return null;
    }

    if (settings.menuWidth !== 'trigger') {
        return Number(settings.menuWidth);
    }

    // A filter pill is only as wide as its word, so its list keeps a floor unless the caller sets one.
    const minWidth = settings.menuMinWidth ?? (settings.variant === 'field' ? 0 : FILTER_MIN_WIDTH);
    const width = Math.max(triggerWidth, minWidth);

    return width > 0 ? width : FILTER_MIN_WIDTH;
}

export function observeWidth(element, onWidth) {
    const measure = () => onWidth(Math.round(element.getBoundingClientRect().width));

    measure();

    if (typeof ResizeObserver === 'undefined') {
        return () => {};
    }

    const observer = new ResizeObserver(measure);

    observer.observe(element);

    return () => observer.disconnect();
}

/** Keeps `onWidth` up to date with the element `target` returns, from `follow()` until `stop()`. */
export function followWidth(target, onWidth) {
    let stopObserving = null;

    function stop() {
        stopObserving?.();
        stopObserving = null;
    }

    function follow() {
        const element = target?.();

        stop();
        stopObserving = element ? observeWidth(element, onWidth) : null;
    }

    return { follow, stop };
}
