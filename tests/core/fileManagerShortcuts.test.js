import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shortcutFor } from '../../src/core/filemanager/shortcuts.js';

const press = (key, code, modifiers = {}) => ({ key, code, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...modifiers });
const state = (overrides = {}) => ({ canWrite: true, hasTextSelection: false, selectedCount: 1, hasSingleFile: true, mac: false, ...overrides });
const nameOf = (event, overrides) => shortcutFor(event, state(overrides))?.name ?? null;

test('the modifier is Ctrl elsewhere and the command key on a Mac', () => {
    assert.equal(nameOf(press('a', 'KeyA', { ctrlKey: true })), 'selectAll');
    assert.equal(nameOf(press('a', 'KeyA', { ctrlKey: true }), { mac: true }), 'jump');
    assert.equal(nameOf(press('a', 'KeyA', { metaKey: true }), { mac: true }), 'selectAll');
});

test('copy leaves marked text to the browser', () => {
    const copy = press('c', 'KeyC', { ctrlKey: true });

    assert.equal(nameOf(copy), 'copy');
    assert.equal(nameOf(copy, { hasTextSelection: true }), null);
});

test('paste copies, with Alt it moves', () => {
    assert.deepEqual(shortcutFor(press('v', 'KeyV', { ctrlKey: true }), state()), { name: 'paste', prevent: true, moving: false });
    assert.equal(shortcutFor(press('v', 'KeyV', { ctrlKey: true, altKey: true }), state()).moving, true);
});

test('what writes is ignored on a read-only volume', () => {
    const readOnly = { canWrite: false };

    assert.equal(nameOf(press('Delete', 'Delete'), readOnly), null);
    assert.equal(nameOf(press('Enter', 'Enter'), readOnly), null);
    assert.equal(nameOf(press('N', 'KeyN', { ctrlKey: true, shiftKey: true }), readOnly), null);
    assert.equal(nameOf(press('c', 'KeyC', { ctrlKey: true }), readOnly), 'copy');
    assert.equal(nameOf(press('ArrowDown', 'ArrowDown'), readOnly), 'move');
});

test('a new folder, with and without the selection', () => {
    assert.equal(nameOf(press('N', 'KeyN', { ctrlKey: true, shiftKey: true })), 'newFolder');
    assert.equal(nameOf(press('n', 'KeyN', { ctrlKey: true, altKey: true })), 'newFolder');
    assert.equal(nameOf(press('N', 'KeyN', { ctrlKey: true, altKey: true, shiftKey: true })), 'newFolderWithItems');
    assert.equal(nameOf(press('n', 'KeyN', { metaKey: true, ctrlKey: true }), { mac: true }), 'newFolderWithItems');
});

test('tabs, view modes and the trash', () => {
    assert.equal(nameOf(press('t', 'KeyT', { altKey: true })), 'newTab');
    assert.equal(nameOf(press('w', 'KeyW', { altKey: true })), 'closeTab');
    assert.equal(shortcutFor(press('2', 'Digit2', { altKey: true }), state()).mode, 'grid');
    assert.equal(nameOf(press('Delete', 'Delete')), 'remove');
    assert.equal(nameOf(press('Backspace', 'Backspace', { metaKey: true }), { mac: true }), 'remove');
    assert.equal(nameOf(press('z', 'KeyZ', { ctrlKey: true })), 'undo');
    assert.equal(nameOf(press('z', 'KeyZ', { ctrlKey: true, shiftKey: true })), null);
});

test('plain keys act on the selection', () => {
    assert.deepEqual(shortcutFor(press('ArrowUp', 'ArrowUp', { shiftKey: true }), state()), { name: 'move', prevent: true, key: 'ArrowUp', extend: true });
    assert.equal(nameOf(press('Enter', 'Enter')), 'rename');
    assert.equal(nameOf(press('Enter', 'Enter'), { selectedCount: 2 }), null);
    assert.equal(nameOf(press(' ', 'Space')), 'quickLook');
    assert.equal(nameOf(press(' ', 'Space'), { hasSingleFile: false }), null);
    assert.equal(nameOf(press('/', 'Slash')), 'search');
    assert.equal(nameOf(press('?', 'Slash', { shiftKey: true })), 'help');
    assert.deepEqual(shortcutFor(press('Escape', 'Escape'), state()), { name: 'clearSelection', prevent: false });
    assert.deepEqual(shortcutFor(press('p', 'KeyP'), state()), { name: 'jump', prevent: false, character: 'p' });
});

test('an unknown combination with a modifier is left alone', () => {
    assert.equal(nameOf(press('p', 'KeyP', { ctrlKey: true })), null);
    assert.equal(nameOf(press('ArrowDown', 'ArrowDown', { ctrlKey: true })), 'open');
    assert.equal(nameOf(press('ArrowUp', 'ArrowUp', { ctrlKey: true })), 'enclosing');
});
