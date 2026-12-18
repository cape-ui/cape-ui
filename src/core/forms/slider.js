function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function decimalsOf(number) {
    const [, fraction = ''] = String(number).split('.');

    return fraction.length;
}

// Binary fractions make 0.1 + 0.2 a hair more than 0.3; a value on the grid carries no more decimals than the grid.
function onGrid(value, settings) {
    return Number(value.toFixed(Math.max(decimalsOf(settings.step), decimalsOf(settings.min))));
}

export function sliderView(settings) {
    const stepped = Array.isArray(settings.options);
    const found = stepped ? settings.options.findIndex((option) => String(option.value) === String(settings.modelValue)) : 0;
    const currentIndex = found === -1 ? 0 : found;
    const lastIndex = stepped ? Math.max(0, settings.options.length - 1) : 0;
    const value = Number(settings.modelValue);
    const numeric = Number.isFinite(value) ? clamp(value, settings.min, settings.max) : settings.min;
    const ratio = stepped
        ? (lastIndex === 0 ? 0 : currentIndex / lastIndex)
        : (settings.max === settings.min ? 0 : (numeric - settings.min) / (settings.max - settings.min));

    return {
        stepped,
        currentIndex,
        lastIndex,
        numeric,
        ratio,
        positionPct: ratio * 100,
        marked: stepped ? currentIndex > 0 : numeric > settings.min,
        ariaValue: stepped
            ? { min: 0, max: lastIndex, now: currentIndex, text: settings.options[currentIndex]?.label }
            : { min: settings.min, max: settings.max, now: numeric, text: String(numeric) },
    };
}

export function sliderValueAt(settings, ratio) {
    const clamped = clamp(ratio, 0, 1);
    const { stepped, lastIndex } = sliderView(settings);

    if (stepped) {
        return settings.options[Math.round(clamped * lastIndex)]?.value;
    }

    const raw = settings.min + clamped * (settings.max - settings.min);

    return clamp(onGrid(settings.min + Math.round((raw - settings.min) / settings.step) * settings.step, settings), settings.min, settings.max);
}

export function sliderStep(settings, direction) {
    const { stepped, lastIndex, currentIndex, numeric } = sliderView(settings);

    if (stepped) {
        return settings.options[clamp(currentIndex + direction, 0, lastIndex)]?.value;
    }

    return clamp(onGrid(numeric + direction * settings.step, settings), settings.min, settings.max);
}

export function sliderKeyValue(settings, key) {
    const { stepped, lastIndex } = sliderView(settings);
    const keys = {
        ArrowLeft: () => sliderStep(settings, -1),
        ArrowDown: () => sliderStep(settings, -1),
        ArrowRight: () => sliderStep(settings, 1),
        ArrowUp: () => sliderStep(settings, 1),
        Home: () => (stepped ? settings.options[0]?.value : settings.min),
        End: () => (stepped ? settings.options[lastIndex]?.value : settings.max),
    };

    return keys[key] ? { value: keys[key]() } : null;
}

export function createSlider({ read, emit, elements = {} }) {
    let dragging = false;
    let picked;

    function pick(value) {
        if (read().disabled || value === undefined) {
            return;
        }

        picked = value;

        if (String(value) !== String(read().modelValue)) {
            emit('update:modelValue', value);
        }
    }

    function commit() {
        const { stepped, currentIndex, numeric } = sliderView(read());
        const shown = stepped ? read().options[currentIndex]?.value : numeric;

        emit('commit', picked ?? shown);
        picked = undefined;
    }

    function ratioAtClientX(clientX) {
        const rect = elements.track?.()?.getBoundingClientRect();

        if (!rect || rect.width === 0) {
            return sliderView(read()).ratio;
        }

        return (clientX - rect.left) / rect.width;
    }

    function pickAt(event) {
        pick(sliderValueAt(read(), ratioAtClientX(event.clientX)));
    }

    function pointerDown(event) {
        if (read().disabled) {
            return;
        }

        dragging = true;
        event.target?.setPointerCapture?.(event.pointerId);
        pickAt(event);
    }

    function pointerMove(event) {
        if (!dragging) {
            return;
        }

        pickAt(event);
    }

    function pointerUp(event) {
        if (!dragging) {
            return;
        }

        dragging = false;
        event.target?.releasePointerCapture?.(event.pointerId);
        commit();
    }

    function keydown(event) {
        if (read().disabled) {
            return;
        }

        const target = sliderKeyValue(read(), event.key);

        if (!target) {
            return;
        }

        event.preventDefault();
        pick(target.value);
        commit();
    }

    return { view: () => sliderView(read()), subscribe: () => () => {}, destroy() {}, pointerDown, pointerMove, pointerUp, keydown };
}
