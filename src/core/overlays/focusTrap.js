const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export function focusablesIn(panel) {
    return [...(panel?.querySelectorAll(FOCUSABLE_SELECTOR) ?? [])].filter((el) => el.offsetParent !== null || el.tagName === 'IFRAME');
}

export function keepTabInside(event, panel) {
    const stops = focusablesIn(panel);

    if (!stops.length) {
        event.preventDefault();
        return;
    }

    const first = stops[0];
    const last = stops[stops.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !panel?.contains(active))) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
    }
}
