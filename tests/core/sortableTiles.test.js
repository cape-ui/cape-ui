import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSortableTiles, moveItem, slotAt } from '../../src/core/behaviour/sortableTiles.js';
import { viewWidthStyle } from '../../src/core/layout/viewWidth.js';

const SLOTS = [{ left: 0, right: 100, top: 0, bottom: 100 }, { left: 110, right: 210, top: 0, bottom: 100 }, { left: 220, right: 320, top: 0, bottom: 100 }];

test('a point finds the slot it lies in', () => {
    assert.equal(slotAt(SLOTS, 150, 50), 1);
    assert.equal(slotAt(SLOTS, 105, 50), -1);
});

test('an item moves without touching the list it came from', () => {
    const boats = ['Heron', 'Tern', 'Gannet'];

    assert.deepEqual(moveItem(boats, 0, 2), ['Tern', 'Gannet', 'Heron']);
    assert.deepEqual(boats, ['Heron', 'Tern', 'Gannet']);
});

test('a view is as wide as its base plus what a docked panel adds', () => {
    assert.deepEqual(viewWidthStyle(1536, 320), { maxWidth: '1856px', '--table-toolbar-h': '61px' });
    assert.deepEqual(viewWidthStyle(1200, undefined).maxWidth, '1200px');
});

function mount(options = {}) {
    globalThis.window = { scrollX: 0, scrollY: 0 };

    let boats = ['Heron', 'Tern', 'Gannet'];
    const reordered = [];
    const tiles = SLOTS.map((slot) => ({ getBoundingClientRect: () => slot, style: { setProperty() {}, removeProperty() {} } }));
    const sortable = createSortableTiles({
        container: () => ({ querySelectorAll: () => tiles }),
        list: { get: () => boats, set: (next) => { boats = next; } },
        onReorder: (list) => reordered.push(list),
        afterRender() {},
        ...options,
    });

    return { sortable, reordered, boats: () => boats };
}

const pointer = (pageX, pageY = 50, extra = {}) => ({ pageX, pageY, pointerId: 1, pointerType: 'mouse', button: 0, preventDefault() {}, ...extra });

test('a drag reorders the list as the pointer travels and reports once on release', () => {
    const { sortable, reordered, boats } = mount();

    sortable.grab(0, pointer(50));
    assert.equal(sortable.held(0), true);
    assert.deepEqual(sortable.styleFor(0), { scale: '1.03', zIndex: 20, transition: 'none' });

    sortable.move(pointer(160));
    assert.deepEqual(boats(), ['Tern', 'Heron', 'Gannet']);
    assert.equal(sortable.view().heldIndex, 1);
    assert.deepEqual(sortable.view().heldOffset, { x: 0, y: 0 });

    sortable.drop(pointer(160));
    assert.equal(sortable.settlingAt(1), true);
    assert.equal(sortable.view().heldIndex, -1);
    assert.deepEqual(reordered, [['Tern', 'Heron', 'Gannet']]);
    assert.equal(sortable.wasDragged(), true);
    assert.equal(sortable.wasDragged(), false);

    sortable.cancel();
    assert.equal(sortable.settlingAt(1), false);
});

test('with a threshold a press stays a click until the pointer travels', () => {
    const { sortable, reordered } = mount({ threshold: 8 });

    sortable.grab(0, pointer(50));
    sortable.move(pointer(53));
    assert.equal(sortable.view().heldIndex, -1);

    sortable.drop(pointer(53));
    assert.deepEqual(reordered, []);
    assert.equal(sortable.wasDragged(), false);
});

test('a switched-off list and a secondary button grab nothing', () => {
    const off = mount({ enabled: () => false }).sortable;
    const { sortable } = mount();

    off.grab(0, pointer(50));
    sortable.grab(0, pointer(50, 50, { button: 2 }));

    assert.equal(off.view().heldIndex, -1);
    assert.equal(sortable.view().heldIndex, -1);
});
