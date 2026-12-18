import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createPopover } from '../../src/core/overlays/popover.js';
import { placePopover } from '../../src/core/overlays/popoverPlacement.js';

const HARBOUR_WINDOW = { width: 1200, height: 800 };
const DEFAULTS = { side: 'bottom', align: null, offset: 4, margin: 16, flip: true };

function box(left, top, width, height) {
    return { left, top, width, height, right: left + width, bottom: top + height };
}

function place(rect, size, overrides = {}) {
    return placePopover(rect, size, HARBOUR_WINDOW, { ...DEFAULTS, ...overrides });
}

test('opens below an anchor on the left and grows to the right', () => {
    assert.deepEqual(place(box(100, 100, 80, 30), { width: 260, height: 200 }), { top: 134, left: 100 });
});

test('stays centred under an anchor in the middle third', () => {
    assert.deepEqual(place(box(560, 100, 80, 30), { width: 260, height: 200 }), { top: 134, left: 470 });
});

test('grows to the left from an anchor in the right third and stays off the edge', () => {
    assert.equal(place(box(1000, 100, 80, 30), { width: 260, height: 200 }).left, 820);
    assert.equal(place(box(1150, 100, 80, 30), { width: 260, height: 200 }).left, 924);
});

test('flips upwards only when the panel would run past the bottom edge', () => {
    const lowAnchor = box(100, 700, 80, 30);

    assert.equal(place(lowAnchor, { width: 260, height: 200 }).top, 496);
    assert.equal(place(lowAnchor, { width: 260, height: 200 }, { flip: false }).top, 734);
    assert.equal(place(lowAnchor, { width: 260, height: 0 }).top, 734);
});

test('a panel asked to open above falls back below when there is no room above', () => {
    assert.equal(place(box(100, 300, 80, 30), { width: 260, height: 200 }, { side: 'top' }).top, 96);
    assert.equal(place(box(100, 100, 80, 30), { width: 260, height: 200 }, { side: 'top' }).top, 134);
    assert.equal(place(box(100, 100, 80, 30), { width: 260, height: 200 }, { side: 'top', flip: false }).top, 16);
});

test('lines up with the start, the middle or the end of the anchor', () => {
    const anchor = box(500, 100, 100, 30);
    const size = { width: 260, height: 200 };

    assert.equal(place(anchor, size, { align: 'start' }).left, 500);
    assert.equal(place(anchor, size, { align: 'center' }).left, 420);
    assert.equal(place(anchor, size, { align: 'end' }).left, 340);
});

test('opens beside the anchor and flips to the other side without room', () => {
    const size = { width: 200, height: 300 };

    assert.deepEqual(place(box(300, 200, 150, 30), size, { side: 'right', offset: 0 }), { top: 200, left: 450 });
    assert.equal(place(box(950, 200, 150, 30), size, { side: 'right', offset: 0 }).left, 750);
    assert.equal(place(box(300, 200, 150, 30), size, { side: 'left', offset: 0 }).left, 100);
    assert.equal(place(box(100, 200, 150, 30), size, { side: 'left', offset: 0 }).left, 250);
});

test('a panel beside the anchor is pulled back inside the window', () => {
    assert.equal(place(box(300, 700, 150, 30), { width: 200, height: 300 }, { side: 'right' }).top, 484);
});

let listeners;

beforeEach(() => {
    listeners = new Map();
    globalThis.window = {
        innerWidth: HARBOUR_WINDOW.width,
        innerHeight: HARBOUR_WINDOW.height,
        addEventListener: (name, listener) => listeners.set(name, listener),
        removeEventListener: (name) => listeners.delete(name),
    };
});

afterEach(() => {
    delete globalThis.window;
});

function mount(overrides = {}) {
    const settings = { open: false, width: 260, zIndex: 60, ...DEFAULTS, ...overrides };
    const panel = { offsetHeight: 0, offsetWidth: 180 };
    const closes = [];
    const popover = createPopover({
        read: () => settings,
        emit: (name) => closes.push(name),
        elements: { anchor: () => ({ getBoundingClientRect: () => box(100, 100, 80, 30) }), panel: () => panel },
        afterRender: (callback) => callback(),
    });

    return { popover, settings, panel, closes };
}

const escape = () => ({ key: 'Escape', stopPropagation() {} });

test('stays unseen until the panel has a height to place', () => {
    const { popover, panel, settings } = mount();

    settings.open = true;
    popover.sync();
    assert.equal(popover.view().placed, false);
    assert.equal(popover.view().panelStyle.opacity, '0');

    panel.offsetHeight = 200;
    popover.position();

    assert.equal(popover.view().placed, true);
    assert.deepEqual(popover.view().panelStyle, { top: '134px', left: '100px', width: '260px', zIndex: 71 });

    settings.open = false;
    popover.sync();
    assert.equal(popover.view().placed, false);
    assert.equal(listeners.size, 0);
});

test('a panel without a set width is measured and keeps its own', () => {
    const { popover, panel, settings } = mount({ width: null, align: 'end' });

    panel.offsetHeight = 120;
    settings.open = true;
    popover.sync();

    assert.deepEqual(popover.view().panelStyle, { top: '134px', left: '16px', zIndex: 71 });
    popover.destroy();
});

test('an open panel lands above the overlay it was opened from', () => {
    const below = mount();
    const above = mount({ zIndex: 10 });

    assert.equal(below.popover.view().layer, 60);

    below.settings.open = true;
    below.popover.sync();
    above.settings.open = true;
    above.popover.sync();

    assert.equal(below.popover.view().layer, 70);
    assert.equal(above.popover.view().layer, 75);

    below.popover.destroy();
    assert.equal(above.popover.view().layer, 70);
    above.popover.destroy();
});

test('Escape closes only the panel on top', () => {
    const below = mount();

    below.settings.open = true;
    below.popover.sync();
    const belowKeydown = listeners.get('keydown');

    const above = mount();

    above.settings.open = true;
    above.popover.sync();
    belowKeydown(escape());
    assert.deepEqual(below.closes, []);

    listeners.get('keydown')(escape());
    assert.deepEqual(above.closes, ['close']);

    above.popover.destroy();
    belowKeydown(escape());
    assert.deepEqual(below.closes, ['close']);
    below.popover.destroy();
});

test('tells its listeners when another overlay changes the stack', () => {
    const { popover } = mount();
    const other = mount();
    let changes = 0;

    popover.subscribe(() => {
        changes++;
    });
    other.settings.open = true;
    other.popover.sync();
    other.popover.destroy();

    assert.ok(changes >= 2);
});
