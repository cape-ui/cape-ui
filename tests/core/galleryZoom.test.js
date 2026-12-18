import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actualSizeScale, clampPan, clampScale, createZoom, fromCentre, isZoomed, panLimit, pinchZoom, softClamp, wheelScale, zoomAbout } from '../../src/core/gallery/zoom.js';

const STAGE = { left: 0, top: 0, width: 1000, height: 600 };

function chart({ natural = 3000, shown = 900, maxZoom = 4, locked = false } = {}) {
    const picture = { naturalWidth: natural, offsetWidth: shown, offsetHeight: 600 };

    return createZoom({ media: () => picture, stage: () => ({ getBoundingClientRect: () => STAGE }), maxZoom: () => maxZoom, locked: () => locked });
}

test('a picture counts as zoomed just above its fitted size', () => {
    assert.equal(isZoomed(1), false);
    assert.equal(isZoomed(1.005), false);
    assert.equal(isZoomed(1.2), true);
});

test('the scale stays between fitted and the limit', () => {
    assert.equal(clampScale(0.4, 4), 1);
    assert.equal(clampScale(9, 4), 4);
});

test('the wheel zooms in when scrolled up and out when scrolled down', () => {
    assert.ok(wheelScale(2, -100) > 2);
    assert.ok(wheelScale(2, 100) < 2);
    assert.equal(wheelScale(2, 0), 2);
});

test('the actual size is how much larger the file is than its rendering', () => {
    assert.equal(actualSizeScale(3000, 1000), 3);
    assert.equal(actualSizeScale(0, 1000), 0);
    assert.equal(actualSizeScale(3000, 0), 0);
});

test('a picture can be panned as far as it overhangs the stage', () => {
    assert.deepEqual(panLimit({ width: 900, height: 600 }, STAGE, 2), { x: 400, y: 300 });
    assert.deepEqual(panLimit({ width: 900, height: 600 }, STAGE, 1), { x: 0, y: 0 });
});

test('a pan past the limit stops there, or follows at a share while dragged', () => {
    assert.equal(softClamp(120, 200), 120);
    assert.equal(softClamp(260, 200), 200);
    assert.equal(softClamp(-260, 200, 0.5), -230);
    assert.deepEqual(clampPan({ x: 100, y: 50 }, 180, -20), { x: 100, y: -20 });
});

test('a point is measured from the middle of the stage, which is also the default', () => {
    assert.deepEqual(fromCentre(STAGE, 700, 100), { x: 200, y: -200 });
    assert.deepEqual(fromCentre(STAGE), { x: 0, y: 0 });
});

test('zooming keeps the point under the pointer where it is', () => {
    assert.deepEqual(zoomAbout({ scale: 1, x: 0, y: 0 }, 2, { x: 200, y: -100 }), { x: -200, y: 100 });
    assert.deepEqual(zoomAbout({ scale: 2, x: -200, y: 100 }, 1, { x: 200, y: -100 }), { x: 0, y: 0 });
});

test('a pinch scales by the spread of the fingers and moves with their middle', () => {
    const start = { distance: 100, scale: 1, mid: { x: 500, y: 300 }, x: 0, y: 0 };

    assert.deepEqual(pinchZoom(start, { x: 400, y: 300 }, { x: 600, y: 300 }, STAGE, 4), { scale: 2, x: 0, y: 0 });
    assert.deepEqual(pinchZoom(start, { x: 420, y: 320 }, { x: 620, y: 320 }, STAGE, 4), { scale: 2, x: 20, y: 20 });
    assert.equal(pinchZoom(start, { x: 0, y: 300 }, { x: 1000, y: 300 }, STAGE, 4).scale, 4.6);
    assert.equal(pinchZoom(start, { x: 499, y: 300 }, { x: 501, y: 300 }, STAGE, 4).scale, 0.85);
});

test('the zoom button goes to the actual size when the file is larger than its rendering', () => {
    const zoom = chart({ natural: 5400, shown: 900 });

    zoom.measureActualSize();
    assert.equal(zoom.store.get().toActualSize, true);

    zoom.toggleActualSize();
    assert.equal(zoom.store.get().scale, 6);
    assert.equal(zoom.zoomed(), true);

    zoom.toggleActualSize();
    assert.deepEqual(zoom.store.get(), { scale: 1, x: 0, y: 0, animate: true, toActualSize: true });
});

test('a small file zooms by a fixed factor instead, and a video not at all', () => {
    const small = chart({ natural: 600, shown: 900 });
    const film = chart({ locked: true });

    small.toggle(700, 100);
    assert.equal(small.store.get().scale, 2.5);
    assert.equal(small.store.get().x, -300);
    assert.equal(small.store.get().y, 300);

    film.toggle();
    assert.equal(film.store.get().scale, 1);
});

test('a drag pans with some give, and letting go throws the picture inside its limits', () => {
    const zoom = chart();

    zoom.zoomTo(2);
    zoom.pan(500, 0);
    assert.deepEqual([zoom.store.get().x, zoom.store.get().animate], [430, false]);

    zoom.fling(1, 0);
    assert.deepEqual([zoom.store.get().x, zoom.store.get().animate], [400, true]);
});

test('a pinch let go near the fitted size snaps back', () => {
    const zoom = chart();
    const start = zoom.startPinch({ x: 450, y: 300 }, { x: 550, y: 300 });

    zoom.pinch(start, { x: 449, y: 300 }, { x: 551, y: 300 });
    assert.equal(zoom.store.get().scale, 1.02);
    zoom.endPinch(start);
    assert.equal(zoom.store.get().scale, 1);

    zoom.pinch(start, { x: 300, y: 300 }, { x: 700, y: 300 });
    zoom.endPinch(start);
    assert.equal(zoom.store.get().scale, 4);
});
