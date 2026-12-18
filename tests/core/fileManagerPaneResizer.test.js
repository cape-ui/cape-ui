import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampWidth, createPaneResizer, draggedWidth, nudgedWidth } from '../../src/core/filemanager/paneResizer.js';

function divider(overrides = {}) {
    const settings = { modelValue: 224, min: 160, max: 480, reset: 224, edge: 'right', ...overrides };
    const emitted = [];
    const resizer = createPaneResizer({ read: () => settings, emit: (name, width) => emitted.push(width === undefined ? name : width) });

    return { resizer, emitted, settings };
}

const pointer = (clientX) => ({ clientX, pointerId: 1, target: { setPointerCapture() {} } });
const key = (name) => ({ key: name, preventDefault() {}, stopPropagation() {} });

test('a width is rounded and kept within its limits', () => {
    assert.equal(clampWidth(100.4, { min: 160, max: 480 }), 160);
    assert.equal(clampWidth(300.6, { min: 160, max: 480 }), 301);
    assert.equal(clampWidth(900, { min: 160, max: 480 }), 480);
});

test('dragging and the arrows widen towards the side the column grows to', () => {
    assert.equal(draggedWidth(224, 40, 'right'), 264);
    assert.equal(draggedWidth(288, 40, 'left'), 248);
    assert.equal(nudgedWidth(224, 'ArrowRight', 'right'), 240);
    assert.equal(nudgedWidth(288, 'ArrowLeft', 'left'), 304);
});

test('a drag reports widths while it runs and commits once at its end', () => {
    const { resizer, emitted } = divider();

    resizer.move(pointer(500));
    resizer.start(pointer(400));
    assert.equal(resizer.view().dragging, true);
    resizer.move(pointer(460));
    resizer.move(pointer(2000));
    resizer.end();
    resizer.end();

    assert.deepEqual(emitted, [284, 480, 'commit']);
    assert.equal(resizer.view().dragging, false);
});

test('an arrow key moves by a step and commits, other keys are left alone', () => {
    const { resizer, emitted } = divider({ edge: 'left', modelValue: 288 });

    resizer.nudge(key('ArrowLeft'));
    resizer.nudge(key('Enter'));

    assert.deepEqual(emitted, [304, 'commit']);
});

test('a double click returns to the default width', () => {
    const { resizer, emitted } = divider({ modelValue: 400 });

    resizer.restore();

    assert.deepEqual(emitted, [224, 'commit']);
});
