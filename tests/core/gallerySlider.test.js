import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SLIDE_DURATION, canStep, createSlider, jumpDirection, neighbourIndex, releaseStep, resistedOffset, trackStyle, wrapIndex } from '../../src/core/gallery/slider.js';

const BERTH_WIDTH = 400;

function harbour(berths, { loop = true, start = 0 } = {}) {
    return createSlider({ count: () => berths, loop: () => loop, width: () => BERTH_WIDTH, start });
}

test('wraps a position around the row in both directions', () => {
    assert.equal(wrapIndex(5, 5), 0);
    assert.equal(wrapIndex(-1, 5), 4);
    assert.equal(wrapIndex(3, 0), 0);
});

test('a row without a loop ends at its edges, a single slide never steps', () => {
    assert.equal(canStep(0, -1, 4, false), false);
    assert.equal(canStep(0, -1, 4, true), true);
    assert.equal(canStep(3, 1, 4, false), false);
    assert.equal(canStep(0, 1, 1, true), false);
});

test('the neighbour is the wrapped slide, the target of a jump, or nothing at an edge', () => {
    assert.equal(neighbourIndex({ index: 0, jump: null }, -1, 4, true), 3);
    assert.equal(neighbourIndex({ index: 0, jump: null }, -1, 4, false), null);
    assert.equal(neighbourIndex({ index: 0, jump: { position: 2, direction: 1 } }, 1, 4, true), 2);
});

test('a jump runs backwards to an earlier slide and forwards over the wrap', () => {
    assert.equal(jumpDirection(3, 1, 6), -1);
    assert.equal(jumpDirection(1, 4, 6), 1);
    assert.equal(jumpDirection(5, 0, 6), 1);
    assert.equal(jumpDirection(0, 5, 6), -1);
});

test('a drag past the edge follows at a third', () => {
    assert.equal(resistedOffset(90, false, true), 30);
    assert.equal(resistedOffset(90, true, true), 90);
    assert.equal(resistedOffset(-90, true, false), -30);
});

test('letting go steps by distance or by speed, and stays otherwise', () => {
    assert.equal(releaseStep(-80, 0, BERTH_WIDTH), 1);
    assert.equal(releaseStep(80, 0, BERTH_WIDTH), -1);
    assert.equal(releaseStep(-10, -0.5, BERTH_WIDTH), 1);
    assert.equal(releaseStep(10, 0.5, BERTH_WIDTH), -1);
    assert.equal(releaseStep(40, 0.1, BERTH_WIDTH), 0);
});

test('the track only animates while a slide is running', () => {
    assert.deepEqual(trackStyle({ offset: -40, animating: false }), { transform: 'translate3d(-40px, 0, 0)', transition: 'none' });
    assert.match(trackStyle({ offset: 0, animating: true }).transition, /^transform 350ms /);
});

test('a step names its target at once and arrives when the slide has run', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(4);

    assert.equal(slider.step(1), true);
    assert.deepEqual(slider.store.get(), { index: 0, target: 1, offset: -BERTH_WIDTH, animating: true, jump: null });

    t.mock.timers.tick(SLIDE_DURATION);
    assert.deepEqual(slider.store.get(), { index: 1, target: 1, offset: 0, animating: false, jump: null });
});

test('a step over the edge of a row without a loop springs back', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(3, { loop: false, start: 2 });

    assert.equal(slider.step(1), false);
    assert.equal(slider.store.get().animating, true);
    assert.equal(slider.store.get().offset, 0);
    assert.equal(slider.nextIndex(), null);
    assert.equal(slider.prevIndex(), 1);
});

test('a jump shows its target as the neighbour on the side it comes from', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(6);

    slider.goTo(3);
    assert.equal(slider.nextIndex(), 3);
    assert.equal(slider.store.get().target, 3);

    t.mock.timers.tick(SLIDE_DURATION);
    assert.equal(slider.store.get().index, 3);
    assert.equal(slider.store.get().jump, null);
    assert.equal(slider.nextIndex(), 4);
});

test('a release beyond the threshold steps, a short one settles back', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(4);

    slider.drag(-30);
    assert.equal(slider.store.get().offset, -30);
    assert.equal(slider.release(-30, 0), false);
    assert.equal(slider.store.get().offset, 0);
    t.mock.timers.tick(SLIDE_DURATION);

    assert.equal(slider.release(-200, 0), true);
    t.mock.timers.tick(SLIDE_DURATION);
    assert.equal(slider.store.get().index, 1);
});

test('catching a running slide finishes it and keeps the picture under the pointer', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(4);

    slider.step(1);

    assert.equal(slider.interrupt(-100), 300);
    assert.equal(slider.store.get().index, 1);
    assert.equal(slider.store.get().animating, false);
});

test('a reset drops a running slide and lands on the wrapped position', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const slider = harbour(4);

    slider.step(1);
    slider.reset(6);
    t.mock.timers.tick(SLIDE_DURATION);

    assert.deepEqual(slider.store.get(), { index: 2, target: 2, offset: 0, animating: false, jump: null });
});
