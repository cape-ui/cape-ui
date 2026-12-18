import assert from 'node:assert/strict';
import { test } from 'node:test';
import { folderRows, isSearching, nextSort, orderLevel, searchRows, viewPayload } from '../../src/core/filemanager/listing.js';
import { findByPrefix } from '../../src/core/filemanager/selectionKeys.js';
import { rangeBetween, steppedIndex, toggleKey, withLast } from '../../src/core/filemanager/selection.js';

const folder = (id, name) => ({ type: 'folder', id, name, updatedAt: '2026-01-01T00:00:00+00:00' });
const file = (id, name, size, updatedAt) => ({ type: 'file', id, name, size, extension: 'TXT', updatedAt });

const QUAY = {
    volume: 'harbour',
    folderId: null,
    path: [],
    folders: [folder(2, 'Tide tables'), folder(1, 'Berths')],
    files: [file(12, 'pilot 10.txt', 900, '2026-03-02T08:00:00+00:00'), file(11, 'pilot 2.txt', 40, '2026-03-01T08:00:00+00:00')],
};

const names = (items) => items.map((item) => item.name);

test('by name, folders stand before files and numbers count as numbers', () => {
    assert.deepEqual(names(orderLevel(QUAY, { sortBy: 'name', sortDirection: 'asc' })), ['Berths', 'Tide tables', 'pilot 2.txt', 'pilot 10.txt']);
});

test('by any other column, folders and files are sorted together', () => {
    assert.deepEqual(names(orderLevel(QUAY, { sortBy: 'size', sortDirection: 'desc' })), ['pilot 10.txt', 'pilot 2.txt', 'Tide tables', 'Berths']);
});

test('a typed word narrows the level by name unless told not to', () => {
    const order = { query: ' PILOT 1 ', sortBy: 'name', sortDirection: 'asc' };

    assert.deepEqual(names(orderLevel(QUAY, order)), ['pilot 10.txt']);
    assert.equal(orderLevel(QUAY, order, false).length, 4);
});

test('an unfolded folder shows its level below it, in the list only', () => {
    const state = { contents: QUAY, mode: 'list', expanded: new Set([1]), children: new Map([[1, { folders: [], files: [file(21, 'north.txt', 5, null)] }]]) };
    const order = { sortBy: 'name', sortDirection: 'asc' };
    const rows = folderRows(state, order);

    assert.deepEqual(rows.map((row) => [row.item.name, row.depth, row.parentId]), [['Berths', 0, null], ['north.txt', 1, 1], ['Tide tables', 0, null], ['pilot 2.txt', 0, null], ['pilot 10.txt', 0, null]]);
    assert.deepEqual(rows[1].path, ['Berths']);
    assert.equal(folderRows({ ...state, mode: 'grid' }, order).length, 4);
});

test('search results come in two groups, each marked at its first row', () => {
    const results = { folders: [{ ...folder(1, 'Berths'), parentId: null, path: [] }], files: [], contentFiles: [{ ...file(11, 'pilot 2.txt', 40, null), parentId: 2, path: ['Tide tables'], snippet: 'berth 4 is dry' }] };
    const rows = searchRows(results, { query: 'berth', sortBy: 'name', sortDirection: 'asc' });

    assert.deepEqual(rows.map((row) => [row.item.name, row.group, row.groupStart]), [['Berths', 'names', true], ['pilot 2.txt', 'content', true]]);
    assert.equal(isSearching('berth', results), true);
    assert.equal(isSearching('  ', results), false);
    assert.equal(isSearching('berth', null), false);
});

test('sorting by the same column turns it round, a new column starts in its natural direction', () => {
    const view = { mode: 'list', tileSize: 160, sortBy: 'name', sortDirection: 'asc' };

    assert.equal(nextSort(view, 'name').sortDirection, 'desc');
    assert.deepEqual(nextSort(view, 'modified'), { ...view, sortBy: 'modified', sortDirection: 'desc' });
    assert.deepEqual(nextSort({ ...view, sortBy: 'size' }, 'owner'), { ...view, sortBy: 'owner', sortDirection: 'asc' });
});

test('the view is saved under the names of the contract', () => {
    assert.deepEqual(viewPayload({ volume: 'harbour', folderId: 4 }, { mode: 'grid', tileSize: 200, sortBy: 'added', sortDirection: 'desc' }), { volume: 'harbour', folder_id: 4, mode: 'grid', tile_size: 200, sort_by: 'added', sort_direction: 'desc' });
});

test('a key is toggled in and out of the selection', () => {
    assert.deepEqual([...toggleKey(new Set(['file-1']), 'file-2')], ['file-1', 'file-2']);
    assert.deepEqual([...toggleKey(new Set(['file-1', 'file-2']), 'file-1')], ['file-2']);
});

test('a range runs between two keys in either direction', () => {
    const keys = ['folder-1', 'folder-2', 'file-11', 'file-12'];

    assert.deepEqual(rangeBetween(keys, 'file-11', 'folder-2'), ['folder-2', 'file-11']);
    assert.deepEqual(rangeBetween(keys, 'folder-1', 'file-12'), keys);
});

test('the arrows step from the key selected last and stop at the ends', () => {
    const keys = ['folder-1', 'folder-2', 'file-11'];

    assert.equal(steppedIndex(keys, new Set(), 1), 0);
    assert.equal(steppedIndex(keys, new Set(), -1), 2);
    assert.equal(steppedIndex(keys, new Set(['folder-1', 'folder-2']), 1), 2);
    assert.equal(steppedIndex(keys, new Set(['file-11']), 3), 2);
    assert.deepEqual([...withLast(new Set(['folder-2', 'file-11']), 'folder-2')], ['file-11', 'folder-2']);
});

test('typed letters find the first name they start', () => {
    assert.equal(findByPrefix(QUAY.files, 'pilot 1').id, 12);
    assert.equal(findByPrefix(QUAY.files, 'anchor'), null);
});
