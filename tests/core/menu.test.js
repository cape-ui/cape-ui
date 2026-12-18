import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createMenu, menuPanelStyle, pressMovedTooFar } from '../../src/core/overlays/menu.js';
import { createMenuItem, menuItemRole, menuItemStaysOpen } from '../../src/core/overlays/menuItem.js';
import { createMenuLevel } from '../../src/core/overlays/menuLevel.js';
import { createMenuSub } from '../../src/core/overlays/menuSub.js';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const key = (name, extra = {}) => ({ key: name, preventDefault() {}, ...extra });

beforeEach(() => {
    globalThis.document = { activeElement: null };
});

afterEach(() => {
    delete globalThis.document;
});

function mountMenu(overrides = {}) {
    const settings = { width: 200, minWidth: null, maxHeight: null, align: null, trigger: 'click', label: '', open: null, disabled: false, ...overrides };
    const emitted = [];
    const menu = createMenu({
        id: 'berth-menu',
        read: () => settings,
        emit: (name, open) => emitted.push(open),
        afterRender: (callback) => callback(),
    });

    return { menu, settings, emitted };
}

test('toggles open and closed and reports each change', () => {
    const { menu, emitted } = mountMenu();

    menu.toggle();
    assert.equal(menu.view().state, 'open');

    menu.toggle();
    assert.equal(menu.view().open, false);
    assert.deepEqual(emitted, [true, false]);
});

test('a disabled menu opens nothing', () => {
    const { menu, emitted } = mountMenu({ disabled: true });

    menu.toggle();
    menu.triggerKeydown(key('ArrowDown'));

    assert.equal(menu.view().open, false);
    assert.deepEqual(emitted, []);
});

test('the arrow keys on the trigger open the menu', () => {
    const { menu } = mountMenu();

    menu.triggerKeydown(key('ArrowUp'));

    assert.equal(menu.view().open, true);
});

test('follows the open setting, except that a context menu only closes this way', () => {
    const click = mountMenu();
    const context = mountMenu({ trigger: 'context' });

    click.settings.open = true;
    click.menu.sync();
    context.settings.open = true;
    context.menu.sync();
    assert.equal(click.menu.view().open, true);
    assert.equal(context.menu.view().open, false);

    click.settings.open = null;
    click.menu.sync();
    assert.equal(click.menu.view().open, true);

    click.settings.open = false;
    click.menu.sync();
    assert.equal(click.menu.view().open, false);
});

test('a menu set open from the start opens once it is in the page', () => {
    const { menu } = mountMenu({ open: true });

    assert.equal(menu.view().open, false);
    menu.mount();
    assert.equal(menu.view().open, true);
    menu.destroy();
});

test('Tab leaves the menu and closes it', () => {
    const { menu, emitted } = mountMenu();

    menu.toggle();
    menu.panelKeydown(key('Tab', { shiftKey: false }));

    assert.deepEqual(emitted, [true, false]);
});

test('a context menu lines up with the start of its point and takes no name from a trigger', () => {
    const context = mountMenu({ trigger: 'context' }).menu.view();
    const click = mountMenu({ align: 'end' }).menu.view();

    assert.equal(context.isContext, true);
    assert.equal(context.align, 'start');
    assert.equal(context.labelledBy, undefined);
    assert.equal(click.align, 'end');
    assert.equal(click.labelledBy, null);
});

test('the width is a number, the trigger width or left to the content', () => {
    assert.equal(mountMenu({ width: 240 }).menu.view().width, 240);
    assert.equal(mountMenu({ width: 'content' }).menu.view().width, null);
    assert.equal(mountMenu({ width: 'trigger', minWidth: 180 }).menu.view().width, 180);
});

test('the panel scrolls past its height and a content-wide one keeps a floor', () => {
    assert.deepEqual(menuPanelStyle({ maxHeight: 320, width: 200, minWidth: null }), { maxHeight: '320px' });
    assert.deepEqual(menuPanelStyle({ maxHeight: null, width: 'content', minWidth: 160 }), { minWidth: '160px', maxWidth: 'calc(100vw - 16px)' });
    assert.deepEqual(menuPanelStyle({ maxHeight: null, width: 'trigger', minWidth: 160 }), {});
});

test('a long press is given up once the finger has wandered', () => {
    const start = { x: 100, y: 100 };

    assert.equal(pressMovedTooFar(start, { clientX: 106, clientY: 108 }), false);
    assert.equal(pressMovedTooFar(start, { clientX: 100, clientY: 111 }), true);
});

test('an entry is a plain item, one of a set or one of several', () => {
    assert.equal(menuItemRole({ checked: null, multiple: false }, true), 'menuitem');
    assert.equal(menuItemRole({ checked: null, multiple: false }, false), undefined);
    assert.equal(menuItemRole({ checked: false, multiple: false }, true), 'menuitemradio');
    assert.equal(menuItemRole({ checked: true, multiple: true }, true), 'menuitemcheckbox');
});

test('only an entry that is kept open or one of several leaves the menu open', () => {
    assert.equal(menuItemStaysOpen({ keepOpen: false, checked: null, multiple: true }), false);
    assert.equal(menuItemStaysOpen({ keepOpen: false, checked: true, multiple: true }), true);
    assert.equal(menuItemStaysOpen({ keepOpen: true, checked: null, multiple: false }), true);
});

function mountItem(overrides = {}) {
    const settings = { disabled: false, checked: null, multiple: false, keepOpen: false, ...overrides };
    const log = [];
    const level = createMenuLevel({ id: 'berth-menu', closeAll: () => log.push('closeAll'), tabOut() {} });
    const item = createMenuItem({ level, read: () => settings, emit: (name) => log.push(name) });

    return { item, log };
}

test('choosing an entry reports the click, then closes the whole menu', () => {
    const { item, log } = mountItem();

    item.activate(key('Enter'));

    assert.deepEqual(log, ['click', 'closeAll']);
});

test('a disabled entry does nothing and one of several keeps the menu open', () => {
    const disabled = mountItem({ disabled: true });
    const several = mountItem({ checked: false, multiple: true });

    disabled.item.activate(key('Enter'));
    several.item.activate(key('Enter'));

    assert.deepEqual(disabled.log, []);
    assert.deepEqual(several.log, ['click']);
});

function mountSub(parent, overrides = {}) {
    const settings = { disabled: false, ...overrides };
    const sub = createMenuSub({ parent, read: () => settings, afterRender: (callback) => callback() });

    sub.mount();

    return sub;
}

test('opening one submenu closes the one beside it', () => {
    const level = createMenuLevel({ id: 'berth-menu', closeAll() {}, tabOut() {} });
    const northQuay = mountSub(level);
    const southQuay = mountSub(level);

    northQuay.show(false);
    assert.equal(northQuay.view().state, 'open');

    southQuay.itemKeydown(key('ArrowRight'));

    assert.equal(northQuay.view().open, false);
    assert.equal(southQuay.view().open, true);

    southQuay.panelKeydown(key('ArrowLeft'));
    assert.equal(southQuay.view().open, false);
});

test('a disabled submenu stays closed', () => {
    const level = createMenuLevel({ id: 'berth-menu', closeAll() {}, tabOut() {} });
    const sub = mountSub(level, { disabled: true });

    sub.show(true);

    assert.equal(sub.view().open, false);
});

test('Tab inside a submenu leaves the whole menu', () => {
    const left = [];
    const level = createMenuLevel({ id: 'berth-menu', closeAll() {}, tabOut: (backwards) => left.push(backwards) });
    const sub = mountSub(level);

    sub.show(true);
    sub.panelKeydown(key('Tab', { shiftKey: true }));

    assert.deepEqual(left, [true]);
});

test('a submenu closes shortly after the pointer moved on to another entry', async () => {
    const level = createMenuLevel({ id: 'berth-menu', closeAll() {}, tabOut() {} });
    const sub = mountSub(level);

    sub.show(false);
    level.pointerEnteredItem({});
    level.holdSub();
    await wait(200);
    assert.equal(sub.view().open, true);

    level.pointerEnteredItem({});
    await wait(200);
    assert.equal(sub.view().open, false);
});

test('Enter on the entry of a submenu already open by hover moves the focus into it', () => {
    const level = createMenuLevel({ id: 'berth-menu', closeAll() {}, tabOut() {} });
    const focused = [];
    const entry = { disabled: false, offsetTop: 0, offsetHeight: 20, getAttribute: () => null, focus: () => focused.push('first entry') };
    const panel = { scrollHeight: 100, clientHeight: 100, querySelectorAll: () => [entry] };
    const sub = createMenuSub({ parent: level, read: () => ({ disabled: false }), elements: { panel: () => panel }, afterRender: (callback) => callback() });

    sub.mount();
    sub.show(false);
    assert.deepEqual(focused, []);

    sub.show(true);
    assert.deepEqual(focused, ['first entry']);
    assert.equal(sub.view().open, true);
});
