import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAppShell } from '../../src/core/layout/appShell.js';
import { createCodeBlock } from '../../src/core/layout/codeBlock.js';
import { createNavTree } from '../../src/core/layout/navTree.js';
import { createTableOfContents, headingDepth, reachedHeading } from '../../src/core/layout/tableOfContents.js';

const GROUPS = [
    { label: 'Harbour', items: [{ label: 'Berths', href: '/berths' }, { label: 'Tides', href: '/tides' }] },
    { label: 'Fleet', items: [{ label: 'Boats', href: '/boats' }] },
];

test('the group holding the current page starts open and a click folds it', () => {
    const settings = { groups: GROUPS, current: '/tides', collapsible: true };
    const tree = createNavTree({ read: () => settings });

    assert.equal(tree.view().isOpen(GROUPS[0]), true);
    assert.equal(tree.view().isOpen(GROUPS[1]), false);

    tree.toggle(GROUPS[0]);
    assert.equal(tree.view().isOpen(GROUPS[0]), false);

    settings.current = '/boats';
    tree.sync();
    assert.equal(tree.view().isOpen(GROUPS[1]), true);
});

test('a tree that does not fold shows every group', () => {
    const tree = createNavTree({ read: () => ({ groups: GROUPS, current: '', collapsible: false }) });

    assert.equal(tree.view().isOpen(GROUPS[1]), true);
});

test('a list of closed groups makes the host the one who holds the state', () => {
    const emitted = [];
    const settings = { groups: GROUPS, current: '/tides', collapsible: true, closed: [] };
    const tree = createNavTree({ read: () => settings, emit: (name, value) => emitted.push([name, value]) });

    assert.equal(tree.view().isOpen(GROUPS[1]), true);

    tree.toggle(GROUPS[1]);
    assert.equal(tree.view().isOpen(GROUPS[1]), true);
    assert.deepEqual(emitted, [['update:closed', ['Fleet']]]);

    settings.closed = ['Fleet', 'hidden-from-this-person'];
    assert.equal(tree.view().isOpen(GROUPS[1]), false);

    settings.current = '/boats';
    tree.sync();
    assert.deepEqual(emitted.at(-1), ['update:closed', ['hidden-from-this-person']]);
});

test('a stored fold holds for the group of the current page', () => {
    const tree = createNavTree({ read: () => ({ groups: GROUPS, current: '/tides', collapsible: true, closed: ['Harbour'] }) });

    assert.equal(tree.view().isOpen(GROUPS[0]), false);
});

test('a tree that holds its own state tells which groups are folded', () => {
    const emitted = [];
    const tree = createNavTree({ read: () => ({ groups: GROUPS, current: '/tides', collapsible: true }), emit: (name, value) => emitted.push([name, value]) });

    tree.toggle(GROUPS[0]);
    assert.deepEqual(emitted, [['update:closed', ['Harbour', 'Fleet']]]);
});

test('a group is known by its key, so a translated label changes nothing', () => {
    const groups = [{ ...GROUPS[0], key: 'harbour', label: 'Hafen' }];
    const tree = createNavTree({ read: () => ({ groups, current: '', collapsible: true, closed: ['harbour'] }) });

    assert.equal(tree.view().isOpen(groups[0]), false);
});

test('a group without a label never folds', () => {
    const loose = { items: [{ label: 'Search', href: '/search' }] };
    const tree = createNavTree({ read: () => ({ groups: [loose, ...GROUPS], current: '', collapsible: true }) });

    tree.toggle(loose);
    assert.equal(tree.view().folds(loose), false);
    assert.equal(tree.view().isOpen(loose), true);
});

test('headings indent from the outermost level down to the deepest step', () => {
    const items = [{ id: 'tides', level: 2 }, { id: 'spring', level: 3 }, { id: 'neap', level: 9 }];

    assert.equal(headingDepth(items, items[0], 3), 0);
    assert.equal(headingDepth(items, items[1], 3), 1);
    assert.equal(headingDepth(items, items[2], 3), 3);
});

test('the last heading above the line is the one reached', () => {
    const headings = [{ id: 'berths', top: -400 }, { id: 'tides', top: 80.5 }, { id: 'boats', top: 600 }];

    assert.equal(reachedHeading(headings, 80), 'tides');
    assert.equal(reachedHeading(headings, -500), null);
});

test('a table of contents that is not in the page ignores new items', () => {
    const settings = { items: [], offset: 80 };
    const contents = createTableOfContents({ read: () => settings });

    settings.items.push({ id: 'tides', label: 'Tides' });
    assert.equal(contents.observed().includes('tides'), true);
    contents.sync();

    assert.equal(contents.view().active, null);
});

test('a code block confirms a copy that went through', async () => {
    const copiedTexts = [];
    const block = createCodeBlock({ read: () => ({ code: 'moor --berth 4' }), copy: async (text) => copiedTexts.push(text) > 0 });

    await block.copy();
    assert.equal(block.view().copied, true);
    assert.deepEqual(copiedTexts, ['moor --berth 4']);
    block.destroy();
});

test('a code block stays quiet when the copy failed', async () => {
    const block = createCodeBlock({ read: () => ({ code: '' }), elements: { body: () => ({ textContent: 'cast off' }) }, copy: async () => false });

    await block.copy();

    assert.equal(block.view().copied, false);
});

test('outside a browser the drawer only keeps its state', () => {
    const settings = { navigationOpen: false };
    const emitted = [];
    const shell = createAppShell({ read: () => settings, emit: (name, value) => emitted.push([name, value]) });

    shell.setOpen(true);
    assert.equal(shell.view().open, true);
    assert.equal(shell.view().overlayId, null);
    assert.equal(shell.view().layer, 70);

    assert.deepEqual(shell.observed(), [false]);
    settings.navigationOpen = true;
    shell.sync();
    settings.navigationOpen = false;
    shell.sync();
    assert.equal(shell.view().open, false);
    assert.deepEqual(emitted, [['update:navigationOpen', true]]);
});
