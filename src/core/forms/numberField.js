function limit(value) {
    return value === null || value === '' ? null : Number(value);
}

export function numberStride(step) {
    const parsed = Number(step);

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function currentNumber(modelValue) {
    const parsed = Number(modelValue);

    return Number.isFinite(parsed) ? parsed : 0;
}

export function numberLimits(settings) {
    const current = currentNumber(settings.modelValue);
    const lower = limit(settings.min);
    const upper = limit(settings.max);

    return { lower, upper, atLower: lower !== null && current <= lower, atUpper: upper !== null && current >= upper };
}

export function steppedNumber(settings, direction) {
    const { lower, upper } = numberLimits(settings);
    let next = currentNumber(settings.modelValue) + direction * numberStride(settings.step);

    if (lower !== null) {
        next = Math.max(lower, next);
    }

    if (upper !== null) {
        next = Math.min(upper, next);
    }

    return next;
}

export function parseNumberInput(raw) {
    if (raw === '' || raw === null) {
        return null;
    }

    const parsed = Number(raw);

    return Number.isNaN(parsed) ? null : parsed;
}

export function createNumberField({ read, emit }) {
    function view() {
        const { atLower, atUpper } = numberLimits(read());

        return { atLower, atUpper };
    }

    function bump(direction) {
        const settings = read();

        if (settings.disabled || settings.readonly) {
            return;
        }

        emit('update:modelValue', steppedNumber(settings, direction));
    }

    function input(event) {
        emit('update:modelValue', parseNumberInput(event.target.value));
    }

    return { view, subscribe: () => () => {}, destroy() {}, bump, input };
}
