/**
 * Puts the focus back on the control a panel or an editor was opened from, once that closes. It
 * moves only when it would otherwise be lost: when it stands in what is going away or nowhere at
 * all, never when the person has gone on to another control.
 *
 * @param {HTMLElement|null|undefined} control
 * @param {HTMLElement|null|undefined} leaving
 */
export function returnFocus(control, leaving) {
    if (!control) {
        return;
    }

    const { activeElement } = document;

    if (!activeElement || activeElement === document.body || leaving?.contains(activeElement)) {
        control.focus({ preventScroll: true });
    }
}
