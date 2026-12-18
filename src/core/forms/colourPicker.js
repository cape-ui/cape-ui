import { format, hsvToRgb, parseHex, rgbToHsv, toHex } from '../format/colour.js';
import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

const COPIED_FOR = 1200;

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

export function nudgeDelta(event) {
    const step = event.shiftKey ? 10 : 1;
    const keys = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };

    return keys[event.key] ?? null;
}

export function pointerRatios(event, box) {
    return [clamp((event.clientX - box.left) / box.width, 0, 1), clamp((event.clientY - box.top) / box.height, 0, 1)];
}

/**
 * The behaviour of a colour picker: a typed hex field, a saturation/value plane, a hue rail, an
 * alpha rail and a palette. `read` returns `modelValue`, `alpha`, `formats` and `disabled`.
 */
export function createColourPicker({ read, emit }) {
    // The picker works in HSV so a drag along one rail never moves the other two.
    const store = createStore({ open: false, text: '', activeFormat: read().formats[0] ?? 'hex', copied: false, h: 200, s: 70, v: 78, alpha: 1 });

    let stopTracking = null;
    let copiedTimer = null;

    function rgba() {
        const { h, s, v, alpha } = store.get();

        return { ...hsvToRgb({ h, s, v }), a: read().alpha ? alpha : 1 };
    }

    function hex() {
        return toHex(rgba(), read().alpha);
    }

    function view() {
        const state = store.get();
        const colour = rgba();
        const hueColour = toHex(hsvToRgb({ h: state.h, s: 100, v: 100 }));

        return {
            open: state.open,
            text: state.text,
            copied: state.copied,
            activeFormat: state.activeFormat,
            hsv: { h: state.h, s: state.s, v: state.v },
            alpha: state.alpha,
            hex: toHex(colour, read().alpha),
            opaque: toHex(colour),
            hueColour,
            display: format(colour, state.activeFormat, read().alpha),
            formatOptions: read().formats.map((kind) => ({ value: kind, label: kind.toUpperCase() })),
            isPreset: (value) => Boolean(parseHex(value)) && toHex(parseHex(value)) === toHex(colour),
        };
    }

    function adopt(value) {
        const parsed = parseHex(value);

        if (!parsed) {
            return false;
        }

        const { h, s, v } = rgbToHsv(parsed);

        store.set({ h: s > 0 && v > 0 ? h : store.get().h, s, v, alpha: parsed.a });

        return true;
    }

    function modelChanged(value) {
        if (value && value !== hex()) {
            adopt(value);
        }

        store.set({ text: value ?? '' });
    }

    function publish() {
        store.set({ text: hex() });
        emit('update:modelValue', hex());
    }

    function typed(value) {
        store.set({ text: value });

        if (adopt(value)) {
            emit('update:modelValue', hex());
        }
    }

    function blur() {
        store.set({ text: adopt(store.get().text) ? hex() : (read().modelValue ?? '') });
    }

    function track(event, onRatio) {
        if (read().disabled) {
            return;
        }

        const element = event.currentTarget;
        const move = (moved) => onRatio(...pointerRatios(moved, element.getBoundingClientRect()));
        const stop = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', stop);
            stopTracking = null;
        };

        event.preventDefault();
        move(event);
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', stop);
        stopTracking = stop;
    }

    function change(patch) {
        store.set(patch);
        publish();
    }

    function nudge(event, apply) {
        const delta = nudgeDelta(event);

        if (!delta) {
            return;
        }

        event.preventDefault();
        change(apply(...delta, store.get()));
    }

    const planeDown = (event) => track(event, (x, y) => change({ s: x * 100, v: (1 - y) * 100 }));
    const hueDown = (event) => track(event, (x) => change({ h: Math.min(359.9, x * 360) }));
    const alphaDown = (event) => track(event, (x) => change({ alpha: Math.round(x * 100) / 100 }));

    const planeKey = (event) => nudge(event, (dx, dy, { s, v }) => ({ s: clamp(s + dx, 0, 100), v: clamp(v + dy, 0, 100) }));
    const hueKey = (event) => nudge(event, (dx, dy, { h }) => ({ h: (h + dx + dy + 360) % 360 }));
    const alphaKey = (event) => nudge(event, (dx, dy, { alpha }) => ({ alpha: clamp(alpha + (dx + dy) / 100, 0, 1) }));

    function pickPreset(value) {
        if (adopt(value)) {
            publish();
        }
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(view().display);
            store.set({ copied: true });
            clearTimeout(copiedTimer);
            copiedTimer = setTimeout(() => store.set({ copied: false }), COPIED_FOR);
        } catch {
            store.set({ copied: false });
        }
    }

    function toggle() {
        store.set({ open: !store.get().open });
    }

    function close() {
        store.set({ open: false });
    }

    function setFormat(activeFormat) {
        store.set({ activeFormat });
    }

    function destroy() {
        stopTracking?.();
        clearTimeout(copiedTimer);
    }

    modelChanged(read().modelValue);

    const reactions = createReactions();

    reactions.onSetting(() => read().modelValue, modelChanged);

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, typed, blur, planeDown, hueDown, alphaDown, planeKey, hueKey, alphaKey, pickPreset, copy, toggle, close, setFormat };
}
