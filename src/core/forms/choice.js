export function sameChoice(a, b) {
    if (a === b) {
        return true;
    }

    if (a === null || b === null || a === undefined || b === undefined) {
        return false;
    }

    if (typeof a === 'object' || typeof b === 'object') {
        return false;
    }

    return String(a) === String(b);
}
