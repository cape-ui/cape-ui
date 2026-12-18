import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menuAnchor, runEntry } from '../../src/core/filemanager/contextMenu.js';
import { ITEMS_MIME, carriesFiles, carriesItems, readDraggedItems } from '../../src/core/filemanager/dragItems.js';
import { createFolderDrop, createTabDrop } from '../../src/core/filemanager/dropTargets.js';
import { createFolderTree, foldersById, parentIds, visibleFolders, withPath } from '../../src/core/filemanager/folderTree.js';

function drag(types, data = {}) {
    const calls = [];

    return { dataTransfer: { types, getData: (type) => data[type] ?? '' }, preventDefault: () => calls.push('prevent'), stopPropagation: () => calls.push('stop'), calls };
}

const HARBOUR = [{
    key: 'north',
    name: 'North harbour',
    folders: [{ id: 1, parentId: null, name: 'Berths', depth: 0 }, { id: 3, parentId: 1, name: 'North quay', depth: 1 }, { id: 4, parentId: 3, name: 'Pontoon', depth: 2 }, { id: 2, parentId: null, name: 'Tide tables', depth: 0 }],
}];

test('a drag is told apart by what it carries', () => {
    const items = drag([ITEMS_MIME], { [ITEMS_MIME]: '{"folders":[1],"files":[12]}' });

    assert.equal(carriesItems(items), true);
    assert.equal(carriesFiles(items), false);
    assert.equal(carriesFiles(drag(['Files'])), true);
    assert.deepEqual(readDraggedItems(items), { folders: [1], files: [12] });
    assert.equal(readDraggedItems(drag(['text/plain'])), null);
});

test('only a folder is marked and dropped on in a list', () => {
    const dropped = [];
    const target = createFolderDrop({ emit: (name, event, folderId) => dropped.push(folderId) });
    const over = drag(['Files']);

    target.over(over, { type: 'file', id: 12 });
    assert.equal(target.view().hoveredFolder, null);
    target.over(drag(['text/plain']), { type: 'folder', id: 1 });
    assert.equal(target.view().hoveredFolder, null);

    target.over(over, { type: 'folder', id: 1 });
    assert.equal(target.view().hoveredFolder, 1);
    assert.deepEqual(over.calls, ['prevent', 'stop']);

    target.drop(drag(['Files']), { type: 'file', id: 12 });
    target.drop(drag(['Files']), { type: 'folder', id: 1 });
    assert.deepEqual(dropped, [1]);
    assert.equal(target.view().hoveredFolder, null);
});

test('a tab is marked while something is held over it', () => {
    const dropped = [];
    const target = createTabDrop({ emit: (name, event, index) => dropped.push(index) });

    target.over(drag([ITEMS_MIME]), 2);
    assert.equal(target.view().hovered, 2);
    target.leave();
    assert.equal(target.view().hovered, null);
    target.drop(drag([ITEMS_MIME]), 1);
    assert.deepEqual(dropped, [1]);
});

test('a folder shows only while every folder above it is unfolded', () => {
    const byId = foldersById(HARBOUR);
    const shown = (expanded) => visibleFolders(HARBOUR[0], byId, new Set(expanded)).map((folder) => folder.name);

    assert.deepEqual(shown([]), ['Berths', 'Tide tables']);
    assert.deepEqual(shown([3]), ['Berths', 'Tide tables']);
    assert.deepEqual(shown([1, 3]), ['Berths', 'North quay', 'Pontoon', 'Tide tables']);
    assert.deepEqual([...parentIds(byId)], [1, 3]);
    assert.deepEqual([...withPath(new Set([2]), [{ id: 1 }, { id: 3 }])], [2, 1, 3]);
});

test('the tree unfolds the open path, toggles a folder and marks what a drag is over', () => {
    const settings = { volumes: HARBOUR, currentVolume: 'north', path: [] };
    const emitted = [];
    const tree = createFolderTree({ read: () => settings, emit: (...report) => emitted.push(report.filter((part) => typeof part !== 'object' || part === null)) });
    const names = () => tree.view().visibleFolders(HARBOUR[0]).map((folder) => folder.name);

    settings.path = [{ id: 1, name: 'Berths' }];
    tree.sync();
    assert.deepEqual(names(), ['Berths', 'North quay', 'Tide tables']);
    tree.toggle({ id: 1 });
    assert.deepEqual(names(), ['Berths', 'Tide tables']);
    assert.equal(tree.view().parentsWithChildren.has(3), true);

    tree.over(drag(['Files']), 'north', 2);
    assert.equal(tree.view().hovered, 'north:2');
    tree.over(drag(['Files']), 'north', null);
    assert.equal(tree.view().hovered, 'north:root');
    tree.drop(drag(['Files']), 'north', 2);
    assert.equal(tree.view().hovered, null);

    tree.overTrash(drag(['Files']), 'north');
    tree.overTrash(drag([ITEMS_MIME]), 'south');
    assert.equal(tree.view().hovered, null);
    tree.overTrash(drag([ITEMS_MIME]), 'north');
    assert.equal(tree.view().hovered, 'north:trash');
    tree.dropOnTrash(drag([ITEMS_MIME]), 'north');

    assert.deepEqual(emitted, [['drop', 2, 'north'], ['drop-trash', 'north']]);
});

test('a context menu closes before its entry runs and has no anchor while closed', () => {
    const order = [];

    runEntry({ action: () => order.push('action') }, () => order.push('close'));

    assert.deepEqual(order, ['close', 'action']);
    assert.equal(menuAnchor(null), null);
});
