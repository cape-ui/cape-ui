import { createStore } from '../state/store.js';
import { distance, midpoint } from './pointer.js';

const ZOOMED_FROM = 1.01;
const TAP_SCALE = 2.5;
const WHEEL_RATE = 0.0025;
const PINCH_FLOOR = 0.85;
const PINCH_OVERSHOOT = 1.15;
const PINCH_RELEASE = 1.05;
const PAN_GIVE = 0.3;
const FLING_MS = 120;

export function isZoomed(scale) {
    return scale > ZOOMED_FROM;
}

export function clampScale(scale, limit) {
    return Math.min(limit, Math.max(1, scale));
}

export function wheelScale(scale, deltaY) {
    return scale * Math.exp(-deltaY * WHEEL_RATE);
}

export function actualSizeScale(naturalWidth, shownWidth) {
    return naturalWidth && shownWidth ? naturalWidth / shownWidth : 0;
}

export function panLimit(image, box, scale) {
    return {
        x: Math.max(0, (image.width * scale - box.width) / 2),
        y: Math.max(0, (image.height * scale - box.height) / 2),
    };
}

export function softClamp(value, max, give = 0) {
    if (Math.abs(value) <= max) {
        return value;
    }

    const overshoot = Math.abs(value) - max;

    return Math.sign(value) * (max + (give ? overshoot * give : 0));
}

export function clampPan(limit, x, y, give = 0) {
    return { x: softClamp(x, limit.x, give), y: softClamp(y, limit.y, give) };
}

export function fromCentre(box, clientX, clientY) {
    const centreX = box.left + box.width / 2;
    const centreY = box.top + box.height / 2;

    return { x: (clientX ?? centreX) - centreX, y: (clientY ?? centreY) - centreY };
}

export function zoomAbout(zoom, scale, point) {
    const ratio = scale / zoom.scale;

    return { x: point.x - (point.x - zoom.x) * ratio, y: point.y - (point.y - zoom.y) * ratio };
}

export function pinchZoom(start, a, b, box, limit) {
    const mid = midpoint(a, b);
    const scale = Math.min(limit * PINCH_OVERSHOOT, Math.max(PINCH_FLOOR, (start.scale * distance(a, b)) / start.distance));
    const about = zoomAbout(start, scale, fromCentre(box, start.mid.x, start.mid.y));

    return { scale, x: about.x + (mid.x - start.mid.x), y: about.y + (mid.y - start.mid.y) };
}

/**
 * Zoom and pan of the shown picture. `media` and `stage` return the rendered picture and the
 * area it moves in, `maxZoom` the largest factor, `locked` whether the shown item cannot be
 * zoomed at all.
 *
 * @param {{media: () => HTMLElement|null, stage: () => HTMLElement|null, maxZoom: () => number, locked: () => boolean}} host
 */
export function createZoom({ media, stage, maxZoom, locked }) {
    const store = createStore({ scale: 1, x: 0, y: 0, animate: false, toActualSize: false });

    function zoomed() {
        return isZoomed(store.get().scale);
    }

    function reset(animate = true) {
        store.set({ animate, scale: 1, x: 0, y: 0 });
    }

    function bounds(scale) {
        const image = media();
        const box = stage()?.getBoundingClientRect();

        if (!image || !box) {
            return { x: 0, y: 0 };
        }

        return panLimit({ width: image.offsetWidth, height: image.offsetHeight }, box, scale);
    }

    function actualSize() {
        const image = media();

        return actualSizeScale(image?.naturalWidth, image?.offsetWidth);
    }

    function measureActualSize() {
        store.set({ toActualSize: actualSize() > 1 });
    }

    function limit() {
        return Math.max(maxZoom(), actualSize());
    }

    function zoomTo(scale, clientX, clientY, animate = true) {
        if (locked()) {
            return;
        }

        const next = clampScale(scale, limit());
        const about = zoomAbout(store.get(), next, fromCentre(stage().getBoundingClientRect(), clientX, clientY));
        const panned = clampPan(bounds(next), about.x, about.y);

        store.set({ animate, scale: next, x: next === 1 ? 0 : panned.x, y: next === 1 ? 0 : panned.y });
    }

    function toggle(clientX, clientY) {
        zoomed() ? reset() : zoomTo(TAP_SCALE, clientX, clientY);
    }

    function toggleActualSize() {
        if (zoomed()) {
            reset();

            return;
        }

        const actual = actualSize();

        zoomTo(actual > 1 ? actual : TAP_SCALE);
    }

    function wheel(event) {
        zoomTo(wheelScale(store.get().scale, event.deltaY), event.clientX, event.clientY, false);
    }

    function startPinch(a, b) {
        const { scale, x, y } = store.get();

        return { distance: distance(a, b), scale, mid: midpoint(a, b), x, y };
    }

    function pinch(start, a, b) {
        store.set({ animate: false, ...pinchZoom(start, a, b, stage().getBoundingClientRect(), limit()) });
    }

    function endPinch(start) {
        const { scale } = store.get();

        scale < PINCH_RELEASE ? reset() : zoomTo(scale, start.mid.x, start.mid.y);
    }

    function pan(x, y) {
        store.set({ animate: false, ...clampPan(bounds(store.get().scale), x, y, PAN_GIVE) });
    }

    function fling(velocityX, velocityY) {
        const { scale, x, y } = store.get();

        store.set({ animate: true, ...clampPan(bounds(scale), x + velocityX * FLING_MS, y + velocityY * FLING_MS) });
    }

    return { store, zoomed, reset, measureActualSize, zoomTo, toggle, toggleActualSize, wheel, startPinch, pinch, endPinch, pan, fling };
}
