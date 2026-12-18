import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWheelSwipe, gestureAxis, isCommitted, isFreshPush } from '../../src/core/gallery/wheelSwipe.js';

function quay() {
    const log = [];
    const onWheel = createWheelSwipe({
        start: () => 0,
        drag: (offset) => log.push(['drag', offset]),
        release: (offset, velocity) => log.push(['release', offset, velocity]),
        width: () => 600,
    });

    return { log, onWheel };
}

function wheel(deltaX, deltaY = 0, overrides = {}) {
    return { deltaX, deltaY, deltaMode: 0, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, ...overrides };
}

test('a gesture has no direction until a few pixels have come in', () => {
    assert.equal(gestureAxis(2, 1), null);
    assert.equal(gestureAxis(10, 1), 'x');
    assert.equal(gestureAxis(5, 9), 'x');
    assert.equal(gestureAxis(1, 12), 'y');
});

test('momentum that grows again is a new push, decaying momentum is not', () => {
    assert.equal(isFreshPush(40, 2, 10), true);
    assert.equal(isFreshPush(14, 2, 10), false);
    assert.equal(isFreshPush(8, 0, 1), false);
    assert.equal(isFreshPush(40, 200, 10), false);
});

test('a pull of a third of the width is certain', () => {
    assert.equal(isCommitted(-180, 600), true);
    assert.equal(isCommitted(120, 600), false);
});

test('a sideways stream drags the slide and lets go once pulled far enough', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { log, onWheel } = quay();

    assert.equal(onWheel(wheel(2)), 'pending');
    assert.equal(onWheel(wheel(60)), 'x');
    assert.deepEqual(log, [['drag', -62]]);

    onWheel(wheel(130));
    assert.equal(log.at(-1)[0], 'release');
    assert.equal(log.at(-1)[1], -192);

    const momentum = wheel(90);

    assert.equal(onWheel(momentum), 'x');
    assert.equal(momentum.prevented, true);
    assert.equal(log.length, 3);
});

test('a stream that falls quiet lets go with only the distance', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { log, onWheel } = quay();

    onWheel(wheel(30));
    t.mock.timers.tick(90);

    assert.deepEqual(log, [['drag', -30], ['release', -30, 0]]);
});

test('a vertical stream and a pinch are left to the page', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { log, onWheel } = quay();

    assert.equal(onWheel(wheel(1, 40)), 'y');
    assert.equal(onWheel(wheel(30, 0, { ctrlKey: true })), 'y');
    assert.deepEqual(log, []);
});
