import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSheet, sheetDragDismisses } from '../../src/core/overlays/sheet.js';

function mount(overrides = {}) {
    const settings = { side: 'bottom', handleOnly: false, ...overrides };
    const closes = [];
    const panel = { offsetHeight: 400 };
    const sheet = createSheet({ read: () => settings, emit: (name) => closes.push(name), elements: { panel: () => panel } });

    return { sheet, closes };
}

const pointer = (clientY, timeStamp) => ({ button: 0, pointerId: 1, clientY, timeStamp });

test('a drag past a quarter of the height or a quick flick dismisses', () => {
    assert.equal(sheetDragDismisses({ offset: 90, height: 400, elapsed: 600 }), false);
    assert.equal(sheetDragDismisses({ offset: 101, height: 400, elapsed: 600 }), true);
    assert.equal(sheetDragDismisses({ offset: 60, height: 400, elapsed: 100 }), true);
    assert.equal(sheetDragDismisses({ offset: 0, height: 400, elapsed: 0 }), false);
});

test('follows the finger downwards and springs back after a short drag', () => {
    const { sheet, closes } = mount();

    sheet.pointerDown(pointer(100, 0), false);
    sheet.pointerMove(pointer(104, 100));
    assert.equal(sheet.view().dragging, false);

    sheet.pointerMove(pointer(150, 400));
    assert.equal(sheet.view().dragging, true);
    assert.equal(sheet.view().panelStyle.transform, 'translateY(50px)');
    assert.equal(sheet.view().panelStyle.transition, 'none');

    sheet.pointerUp(pointer(150, 800));
    assert.deepEqual(closes, []);
    assert.equal(sheet.view().panelStyle.transform, undefined);
    assert.equal(sheet.view().dragging, false);
});

test('never moves upwards', () => {
    const { sheet } = mount();

    sheet.pointerDown(pointer(100, 0), false);
    sheet.pointerMove(pointer(60, 300));

    assert.equal(sheet.view().panelStyle.transform, undefined);
});

test('a long drag asks to close and keeps the sheet where it was let go', () => {
    const { sheet, closes } = mount();

    sheet.pointerDown(pointer(100, 0), false);
    sheet.pointerMove(pointer(260, 900));
    sheet.pointerUp(pointer(260, 1000));

    assert.deepEqual(closes, ['close']);
    assert.equal(sheet.view().panelStyle.transform, 'translateY(160px)');

    sheet.left();
    assert.equal(sheet.view().panelStyle.transform, undefined);
});

test('a click that ends a drag is swallowed', () => {
    const { sheet } = mount();
    const click = { stopped: false, stopPropagation() { this.stopped = true; }, preventDefault() {} };

    sheet.clickCapture(click);
    assert.equal(click.stopped, false);

    sheet.pointerDown(pointer(100, 0), false);
    sheet.pointerMove(pointer(140, 300));
    sheet.clickCapture(click);

    assert.equal(click.stopped, true);
});

test('a sheet from the right and an unmeasured body start no drag', () => {
    const right = mount({ side: 'right' });
    const bottom = mount();

    right.sheet.pointerDown(pointer(100, 0), false);
    right.sheet.pointerMove(pointer(200, 300));
    bottom.sheet.pointerDown(pointer(100, 0), true);
    bottom.sheet.pointerMove(pointer(200, 300));

    assert.equal(right.sheet.view().fromRight, true);
    assert.equal(right.sheet.view().dragging, false);
    assert.equal(bottom.sheet.view().dragging, false);
});

test('Escape asks to close', () => {
    const { sheet, closes } = mount();

    sheet.keydown({ key: 'Escape', stopPropagation() {} });

    assert.deepEqual(closes, ['close']);
    assert.equal(sheet.view().layer, 70);
});
