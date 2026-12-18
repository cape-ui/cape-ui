// Chrome lets script focus match :focus-visible until the pointer has focused something, so the last input decides too.
let lastInputWasKeyboard = false;
let tracking = false;

export function trackInputModality() {
    if (tracking || typeof document === 'undefined') {
        return;
    }

    tracking = true;
    document.addEventListener('keydown', () => { lastInputWasKeyboard = true; }, true);
    document.addEventListener('pointerdown', () => { lastInputWasKeyboard = false; }, true);
}

export function isKeyboardFocus(target) {
    if (!lastInputWasKeyboard) {
        return false;
    }
    try {
        return target.matches(':focus-visible');
    } catch {
        return false;
    }
}
