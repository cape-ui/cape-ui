const KEYS = { ArrowLeft: 'previous', ArrowRight: 'next', Escape: 'escape', '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut' };
const VIDEO_KEYS = { k: 'toggleVideo', K: 'toggleVideo', m: 'toggleMute', M: 'toggleMute', ',': 'frameBack', '.': 'frameForward' };

export function keyAction(event, onVideo) {
    if (event.key === ' ') {
        return onVideo ? 'toggleVideo' : 'toggleSlideshow';
    }

    if (Object.hasOwn(KEYS, event.key)) {
        return KEYS[event.key];
    }

    if (onVideo && !event.ctrlKey && !event.metaKey && !event.altKey && Object.hasOwn(VIDEO_KEYS, event.key)) {
        return VIDEO_KEYS[event.key];
    }

    return null;
}

export function leftToSlider(event) {
    return (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.composedPath().some((element) => element.getAttribute?.('role') === 'slider');
}

export function focusWrap(focusable, active, backwards) {
    if (focusable.length === 0) {
        return null;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (backwards && active === first) {
        return last;
    }

    return !backwards && active === last ? first : null;
}

export function trapFocus(event, root, active) {
    const focusable = [...(root?.querySelectorAll('button, a[href]') ?? [])].filter((element) => element.offsetParent !== null);
    const next = focusWrap(focusable, active, event.shiftKey);

    if (next) {
        event.preventDefault();
        next.focus();
    }
}
