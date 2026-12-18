import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

// Long enough to be felt, short enough that nobody waits for it.
const TRAVEL_MS = 260;

const FORWARD_KEYS = ['ArrowRight', 'ArrowDown'];
const BACKWARD_KEYS = ['ArrowLeft', 'ArrowUp'];

function takenValues(settings) {
    return settings.multiple ? [...(settings.modelValue ?? [])] : [];
}

export function isTaken(settings, value) {
    return settings.multiple
        ? takenValues(settings).some((entry) => entry === value)
        : settings.modelValue === value;
}

export function isClosed(settings, option) {
    return settings.disabled || option.disabled === true;
}

export function canPick(settings, value) {
    const option = settings.options.find((entry) => entry.value === value);

    return !(settings.disabled || option?.disabled === true);
}

export function valueAfterPick(settings, value) {
    if (settings.multiple) {
        const taken = takenValues(settings);

        return isTaken(settings, value) ? taken.filter((entry) => entry !== value) : [...taken, value];
    }

    return settings.clearable && isTaken(settings, value) ? null : value;
}

export function reachableOptions(settings) {
    return settings.options.filter((option) => !isClosed(settings, option));
}

export function tabStopValue(settings) {
    const reachable = reachableOptions(settings);

    return (reachable.find((option) => isTaken(settings, option.value)) ?? reachable[0])?.value;
}

export function isStrideKey(event) {
    const named = [...FORWARD_KEYS, ...BACKWARD_KEYS, 'Home', 'End'].includes(event.key);

    return named && !(event.altKey || event.ctrlKey || event.metaKey);
}

export function strideTarget(key, from, last) {
    if (key === 'Home') {
        return 0;
    }

    if (key === 'End') {
        return last;
    }

    if (FORWARD_KEYS.includes(key)) {
        return from === last ? 0 : from + 1;
    }

    return from === 0 ? last : from - 1;
}

/**
 * The behaviour of a strip of options, free of any framework.
 *
 * `read` returns the current settings: `options`, `modelValue`, `multiple`, `clearable`,
 * `disabled` and the `variant` the strip is drawn in. `emit` receives the name of the event and
 * the new value. `elements` returns the rendered `strip` once it exists.
 *
 * @param {{read: () => object, emit: (name: string, value: unknown) => void, elements?: {strip?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createOptionStrip({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ x: 0, width: 0, shown: false, still: true, moving: false });

    let watcher = null;
    let settle = null;

    /*
     * One frame, one answer: rather than lighting up a different segment, the surface travels to it.
     * The movement is what says the two belong to the same question — a surface that blinks from
     * here to there reads as two separate things.
     *
     * Only where a single answer is picked; with several switches on at once there is nothing for one
     * surface to point at, so those keep their own.
     */
    function slides() {
        const settings = read();

        return settings.variant === 'segmented' && !settings.multiple;
    }

    function view() {
        return { surface: store.get(), slides: slides() };
    }

    function pick(value) {
        const settings = read();

        if (!canPick(settings, value)) {
            return;
        }

        emit('update:modelValue', valueAfterPick(settings, value));
    }

    function tabStop(option) {
        const settings = read();

        return settings.multiple || tabStopValue(settings) === option.value ? 0 : -1;
    }

    function keydown(event) {
        const settings = read();

        if (settings.multiple || !isStrideKey(event)) {
            return;
        }

        const buttons = [...event.currentTarget.querySelectorAll('.cape-option-strip__option:not([disabled])')];
        const from = buttons.indexOf(event.target.closest('.cape-option-strip__option'));

        if (from === -1) {
            return;
        }

        const to = strideTarget(event.key, from, buttons.length - 1);

        event.preventDefault();
        buttons[to].focus();
        emit('update:modelValue', reachableOptions(settings)[to].value);
    }

    function measure() {
        const strip = elements.strip?.() ?? null;
        const settings = read();

        if (!slides() || strip === null) {
            return;
        }

        const index = settings.options.findIndex((option) => isTaken(settings, option.value));
        const button = index < 0 ? null : strip.querySelectorAll('button')[index];
        // Measured, not read off `offsetLeft`: whole pixels there leave the last segment short.
        const box = button?.getBoundingClientRect();

        if (!button || !box.width) {
            store.set({ shown: false, still: true, moving: false });

            return;
        }

        const stripBox = strip.getBoundingClientRect();
        // A strip inside a modal that scales in is measured mid-transform; the ratio takes the scale back out.
        const unscale = stripBox.width ? (parseFloat(getComputedStyle(strip).width) || strip.offsetWidth) / stripBox.width : 1;
        const x = (box.left - stripBox.left) * unscale;
        const width = box.width * unscale;

        // The first placement must not travel in from the left edge.
        const still = !store.get().shown;
        const moves = !still && store.get().x !== x;

        store.set({ x, width, shown: true, still, moving: moves });

        if (still) {
            requestAnimationFrame(() => store.set({ still: false }));
        }

        if (moves) {
            // Stretched while under way, round again on arrival — a hint of a bubble, no bounce house.
            window.clearTimeout(settle);
            settle = window.setTimeout(() => store.set({ moving: false }), TRAVEL_MS * 0.55);
        }
    }

    function remeasure() {
        afterRender(measure);
    }

    const reactions = createReactions();

    reactions.onSetting([() => read().modelValue, () => read().options, () => read().variant], remeasure, { deep: true });

    function mount() {
        const strip = elements.strip?.();

        remeasure();

        if (window.ResizeObserver && strip) {
            watcher = new ResizeObserver(remeasure);
            watcher.observe(strip);
        }
    }

    function destroy() {
        watcher?.disconnect();

        if (typeof window !== 'undefined') {
            window.clearTimeout(settle);
        }
    }

    return {
        view,
        subscribe: store.subscribe,
        mount,
        destroy,
        observed: reactions.observed,
        sync: reactions.sync,
        pick,
        keydown,
        tabStop,
        isTaken: (value) => isTaken(read(), value),
        closed: (option) => isClosed(read(), option),
    };
}
