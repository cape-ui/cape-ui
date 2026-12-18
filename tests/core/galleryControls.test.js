import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampFraction, createControlSlider, fractionAt, keyMove, percent } from '../../src/core/gallery/controlSlider.js';
import { audibleVolume, elapsedText, frameKeyDirection, isSilent, playedShare, seekStep, stepFrameOnKey, volumeText } from '../../src/core/gallery/videoControls.js';

function tideGauge(settings) {
    const emitted = [];
    const captured = [];
    const slider = createControlSlider({
        read: () => settings,
        emit: (name, fraction) => emitted.push(fraction),
        elements: {
            bar: () => ({ setPointerCapture: (id) => captured.push(id) }),
            track: () => ({ getBoundingClientRect: () => ({ left: 100, width: 200 }) }),
        },
    });

    return { slider, emitted, captured };
}

function key(name, overrides = {}) {
    return { key: name, prevented: false, stopped: false, preventDefault() { this.prevented = true; }, stopPropagation() { this.stopped = true; }, ...overrides };
}

test('a share stays between nothing and all', () => {
    assert.equal(clampFraction(1.3), 1);
    assert.equal(clampFraction(-0.3), 0);
    assert.equal(percent(0.25), '25%');
    assert.equal(percent(4), '100%');
});

test('a pointer names the share of the track it stands on', () => {
    assert.equal(fractionAt(150, { left: 100, width: 200 }), 0.25);
    assert.equal(fractionAt(20, { left: 100, width: 200 }), 0);
});

test('arrow keys move by a step, Home and End to the ends', () => {
    assert.equal(keyMove('ArrowLeft', 0.1), -0.1);
    assert.equal(keyMove('ArrowUp', 0.1), 0.1);
    assert.equal(keyMove('Home', 0.1), -1);
    assert.equal(keyMove('Enter', 0.1), undefined);
});

test('a drag reports the pointed share until the pointer lifts', () => {
    const { slider, emitted, captured } = tideGauge({ value: 0.5, buffered: 0.8, step: 0.05 });

    slider.pointerMove({ clientX: 150 });
    slider.pointerDown({ button: 2, clientX: 150 });
    assert.deepEqual(emitted, []);

    slider.pointerDown({ button: 0, pointerId: 7, clientX: 150 });
    slider.pointerMove({ clientX: 250 });
    assert.equal(slider.view().dragging, true);
    slider.pointerUp();
    slider.pointerMove({ clientX: 300 });

    assert.deepEqual(emitted, [0.25, 0.75]);
    assert.deepEqual(captured, [7]);
    assert.equal(slider.view().dragging, false);
});

test('the keyboard moves the handle and keeps the key from the page', () => {
    const { slider, emitted } = tideGauge({ value: 0.98, buffered: 0, step: 0.05 });
    const right = key('ArrowRight');
    const other = key('a');

    slider.keydown(right);
    slider.keydown(key('Home'));
    slider.keydown(other);

    assert.deepEqual(emitted, [1, 0]);
    assert.equal(right.prevented && right.stopped, true);
    assert.equal(other.prevented, false);
});

test('the view names the widths of the bars and the value for screen readers', () => {
    const { slider } = tideGauge({ value: 0.333, buffered: 0.6, step: 0.05 });

    assert.deepEqual(slider.view(), { dragging: false, valueWidth: '33.300000000000004%', bufferedWidth: '60%', valueNow: 33 });
});

test('the played share and the seek step follow the length of the film', () => {
    assert.equal(playedShare(30, 120), 0.25);
    assert.equal(playedShare(30, 0), 0);
    assert.equal(seekStep(100), 0.05);
    assert.equal(seekStep(20), 0.25);
    assert.equal(seekStep(0), 0.05);
});

test('a muted film and one at volume zero are both silent', () => {
    assert.equal(isSilent({ muted: true, volume: 0.8 }), true);
    assert.equal(isSilent({ muted: false, volume: 0 }), true);
    assert.equal(audibleVolume({ muted: true, volume: 0.8 }), 0);
    assert.equal(volumeText({ muted: false, volume: 0.4 }), '40 %');
});

test('the elapsed time reads as two clocks', () => {
    assert.equal(elapsedText({ time: 12, duration: 100 }), '0:12 / 1:40');
});

test('comma and period step a frame unless a modifier is held', () => {
    assert.equal(frameKeyDirection(key(',')), -1);
    assert.equal(frameKeyDirection(key('.')), 1);
    assert.equal(frameKeyDirection(key('.', { metaKey: true })), 0);
    assert.equal(frameKeyDirection(key('k')), 0);

    const steps = [];
    const period = key('.');

    stepFrameOnKey(period, { stepFrame: (direction) => steps.push(direction) });
    stepFrameOnKey(key('x'), { stepFrame: (direction) => steps.push(direction) });

    assert.deepEqual(steps, [1]);
    assert.equal(period.prevented && period.stopped, true);
});
