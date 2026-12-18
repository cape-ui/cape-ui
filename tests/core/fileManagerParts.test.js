import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clipboardOf, mayPaste, pastePayload } from '../../src/core/filemanager/clipboard.js';
import { knownItems } from '../../src/core/filemanager/dragDrop.js';
import { zipUrl } from '../../src/core/filemanager/downloads.js';
import { firstError } from '../../src/core/filemanager/errors.js';
import { createFolderCache } from '../../src/core/filemanager/folderCache.js';
import { allFoldersOf, fileIcon, itemKey, toPayload, totalSize, withId } from '../../src/core/filemanager/items.js';
import { boxBetween, edgeScroll, isDrag, touches } from '../../src/core/filemanager/marquee.js';
import { memo } from '../../src/core/state/memo.js';
import { sharedParent } from '../../src/core/filemanager/naming.js';
import { enclosingPlace, placeUrl, trashUrlOf } from '../../src/core/filemanager/navigation.js';
import { paneLayout } from '../../src/core/filemanager/panes.js';
import { isWorthPrefetching } from '../../src/core/filemanager/previewPrefetch.js';
import { createTabs, initialTabs, tabsPayload, withoutTab } from '../../src/core/filemanager/tabs.js';
import { memoryTrail } from '../../src/core/filemanager/trail.js';
import { isCostly, movePayload, placeAfterRemoval } from '../../src/core/filemanager/transfers.js';
import { createUndo, moveBack, originGroups } from '../../src/core/filemanager/undo.js';
import { uploadBatches, uploadForm } from '../../src/core/filemanager/uploads.js';

const BOATS = [{ type: 'folder', id: 3, name: 'Ketches' }, { type: 'file', id: 31, name: 'mooring.pdf', size: 2048, isPdf: true }, { type: 'file', id: 32, name: 'jetty.png', size: 1024, isImage: true }];
const LIMITS = { info: { min: 240, max: 640, default: 288 }, tree: { min: 160, max: 480, default: 224 } };

test('items are keyed, sized and sent as a selection', () => {
    assert.deepEqual(BOATS.map(itemKey), ['folder-3', 'file-31', 'file-32']);
    assert.deepEqual(toPayload(BOATS), { folders: [3], files: [31, 32] });
    assert.equal(totalSize(BOATS), 3072);
    assert.deepEqual(BOATS.map(fileIcon), ['cape:outline:folder', 'cape:outline:document-text', 'cape:outline:photo']);
    assert.equal(withId('/harbour/files/__ID__', 31), '/harbour/files/31');
    assert.deepEqual(allFoldersOf([{ key: 'north', folders: [{ id: 3, name: 'Ketches' }] }]), [{ id: 3, name: 'Ketches', volume: 'north' }]);
});

test('the address names the place, leaving out the first volume and an empty folder', () => {
    const origin = 'https://harbour.test';

    assert.equal(placeUrl('/files', origin, { volume: 'north', folderId: null }, 'north'), 'https://harbour.test/files');
    assert.equal(placeUrl('/files', origin, { volume: 'south', folderId: 4, fileId: 31 }, 'north'), 'https://harbour.test/files?volume=south&folder=4&file=31');
    assert.equal(trashUrlOf('https://harbour.test/files?volume=south'), 'https://harbour.test/files?volume=south&trash=1');
});

test('the enclosing folder is the step before the last, with the last one selected', () => {
    assert.equal(enclosingPlace([]), null);
    assert.deepEqual(enclosingPlace([{ id: 4, name: 'Quays' }]), { folderId: null, selectKey: 'folder-4' });
    assert.deepEqual(enclosingPlace([{ id: 4 }, { id: 7 }]), { folderId: 4, selectKey: 'folder-7' });
});

test('a trail kept in memory walks back and forward and drops what lay ahead', () => {
    const visited = [];
    const trail = memoryTrail((state) => visited.push(state.folder));

    trail.start({ folder: null });
    trail.push({ folder: 4 });
    trail.push({ folder: 7 });
    trail.back();
    trail.back();
    trail.back();
    trail.forward();
    trail.push({ folder: 9 });
    trail.forward();

    assert.deepEqual(visited, [4, null, 4]);
});

test('a folder is fetched once while its request runs and kept afterwards', async () => {
    const asked = [];
    const http = { get: async (url, { params }) => (asked.push(params), { data: { data: { volume: params.volume, folderId: params.folder ?? null, folders: [], files: [] } } }) };
    const cache = createFolderCache({ http, url: () => '/harbour/contents' });

    const [first, second] = await Promise.all([cache.fetch('north', 4), cache.fetch('north', 4)]);

    assert.equal(first, second);
    assert.equal(asked.length, 1);
    assert.equal(cache.get('north', 4), first);

    await cache.fetch('north', 4, { fresh: true });
    assert.equal(asked.length, 2);

    cache.prefetchSubfolders({ volume: 'north', folders: [{ id: 4 }, { id: 5 }] });
    assert.deepEqual(asked.at(-1), { volume: 'north', folder: 5 });
    assert.equal(asked.length, 3);
});

test('pasting needs a writable target and, across volumes, the right to transfer', () => {
    const clipboard = clipboardOf('north', BOATS);
    const canWriteTo = (volume) => volume !== 'archive';

    assert.deepEqual(clipboard.items[0], { type: 'folder', id: 3, name: 'Ketches' });
    assert.equal(mayPaste(null, 'north', { canWriteTo, mayTransfer: true }), false);
    assert.equal(mayPaste(clipboard, 'north', { canWriteTo, mayTransfer: false }), true);
    assert.equal(mayPaste(clipboard, 'south', { canWriteTo, mayTransfer: false }), false);
    assert.equal(mayPaste(clipboard, 'south', { canWriteTo, mayTransfer: true }), true);
    assert.equal(mayPaste(clipboard, 'archive', { canWriteTo, mayTransfer: true }), false);
    assert.equal(mayPaste(clipboardOf('archive', BOATS), 'north', { moving: true, canWriteTo, mayTransfer: true }), false);
});

test('a folder is never moved into itself', () => {
    const clipboard = clipboardOf('north', BOATS);

    assert.deepEqual(pastePayload(clipboard, 3, 'north', true), { folders: [], files: [31, 32], target_volume: 'north', target_id: 3 });
    assert.deepEqual(pastePayload(clipboard, 3, 'north', false).folders, [3]);
    assert.deepEqual(movePayload(BOATS, 3), { folders: [], files: [31, 32] });
});

test('only work on a remote volume that is large asks first', () => {
    assert.equal(isCostly({ remote: false, files: 900, bytes: 9e9 }), false);
    assert.equal(isCostly({ remote: true, files: 1, bytes: 1024 }), false);
    assert.equal(isCostly({ remote: true, files: 2, bytes: 1024 }), true);
    assert.equal(isCostly({ remote: true, files: 1, bytes: 60 * 1024 * 1024 }), true);
});

test('removing a folder of the open path leads to the folder above it', () => {
    const path = [{ id: 4, name: 'Quays' }, { id: 7, name: 'East' }];

    assert.equal(placeAfterRemoval(path, [BOATS[1]]), undefined);
    assert.equal(placeAfterRemoval(path, [{ type: 'folder', id: 7 }]), 4);
    assert.equal(placeAfterRemoval(path, [{ type: 'folder', id: 4 }]), null);
});

test('a move is taken back one origin folder at a time', async () => {
    const origins = [{ type: 'file', id: 31, volume: 'north', folderId: 4 }, { type: 'folder', id: 3, volume: 'north', folderId: null }, { type: 'file', id: 32, volume: 'north', folderId: 4 }];
    const sent = [];

    assert.equal(originGroups(origins).length, 2);
    await moveBack({ send: async (url, method, body) => sent.push(body) }, '/harbour/move', origins);

    assert.deepEqual(sent, [{ folders: [], files: [31, 32], target_volume: 'north', target_id: 4 }, { folders: [3], files: [], target_volume: 'north', target_id: null }]);
});

test('the latest step is undone first and a failure is reported', async () => {
    const log = [];
    const undo = createUndo({ onUndo: () => log.push('refreshed'), onFailure: (error) => log.push(error.message) });

    undo.offer('first', () => log.push('first back'));
    undo.offer('second', () => Promise.reject(new Error('the tide is out')));
    assert.deepEqual(undo.store.get().notice, { id: 2, message: 'second' });

    await undo.undoLast();
    assert.equal(undo.store.get().notice, null);
    await undo.undoLast();
    await undo.undoLast();

    assert.deepEqual(log, ['the tide is out', 'first back', 'refreshed']);
});

test('uploads go in batches of twenty with their paths', () => {
    const entries = Array.from({ length: 45 }, (unused, index) => ({ file: new Blob([String(index)]), path: index % 2 ? 'logs' : '' }));
    const form = uploadForm(entries.slice(0, 2), 'north', 4);

    assert.deepEqual(uploadBatches(entries).map((batch) => batch.length), [20, 20, 5]);
    assert.deepEqual(form.getAll('paths[]'), ['', 'logs']);
    assert.equal(form.get('volume'), 'north');
    assert.equal(form.get('folder_id'), '4');
    assert.equal(uploadForm([], 'north', null).has('folder_id'), false);
});

test('the zip address lists the selection', () => {
    assert.equal(zipUrl('/harbour/zip', BOATS), '/harbour/zip?folders%5B%5D=3&files%5B%5D=31&files%5B%5D=32');
});

test('dragged ids are matched to the items on screen, unknown ones kept bare', () => {
    assert.deepEqual(knownItems({ folders: [9], files: [31] }, BOATS), [{ type: 'folder', id: 9 }, BOATS[1]]);
});

test('a new folder for a selection goes where all of it lies, else into the open folder', () => {
    const rows = new Map([['file-31', { parentId: 7 }], ['file-32', { parentId: 7 }], ['folder-3', { parentId: 4 }]]);

    assert.equal(sharedParent(BOATS.slice(1), rows, 4), 7);
    assert.equal(sharedParent(BOATS, rows, 4), 4);
});

test('the side columns share the room the window leaves', () => {
    const wide = paneLayout({ windowWidth: 1920, treeWidth: 224, infoWidth: 288, infoOpen: true }, LIMITS);
    const narrow = paneLayout({ windowWidth: 1000, treeWidth: 400, infoWidth: 500, infoOpen: true }, LIMITS);

    assert.deepEqual(wide, { shownTreeWidth: 224, infoMax: 640, shownInfoWidth: 288, treeMax: 480 });
    assert.deepEqual(narrow, { shownTreeWidth: 200, infoMax: 240, shownInfoWidth: 240, treeMax: 200 });
    assert.equal(paneLayout({ windowWidth: 1000, treeWidth: 400, infoWidth: 500, infoOpen: false }, LIMITS).treeMax, 440);
});

test('a preview is fetched ahead only for pictures and PDFs of a sensible size', () => {
    assert.equal(isWorthPrefetching(null), false);
    assert.equal(isWorthPrefetching(BOATS[1]), true);
    assert.equal(isWorthPrefetching({ ...BOATS[2], size: 40 * 1024 * 1024 }), false);
    assert.equal(isWorthPrefetching({ type: 'file', size: 10 }), false);
});

test('the marquee starts after a few pixels, covers what it touches and scrolls near the edges', () => {
    const box = boxBetween({ x: 50, y: 80 }, { x: 10, y: 20 });

    assert.deepEqual(box, { left: 10, top: 20, width: 40, height: 60 });
    assert.equal(isDrag({ x: 0, y: 0 }, { x: 2, y: 2 }), false);
    assert.equal(isDrag({ x: 0, y: 0 }, { x: 4, y: 0 }), true);
    assert.equal(touches(box, { x: 40, y: 70 }, { width: 100, height: 28 }), true);
    assert.equal(touches(box, { x: 50, y: 70 }, { width: 100, height: 28 }), false);
    assert.equal(edgeScroll(590, { top: 100, bottom: 600 }), 14);
    assert.equal(edgeScroll(110, { top: 100, bottom: 600 }), -14);
    assert.equal(edgeScroll(300, { top: 100, bottom: 600 }), 0);
});

test('tabs start from what was saved, with the shown one at the opening place', () => {
    const start = { volume: 'north', folderId: 4 };

    assert.deepEqual(initialTabs([], 3, start), { tabs: [start], active: 0 });
    assert.deepEqual(initialTabs([{ volume: 'north', folderId: null }, { volume: 'south', folderId: 9 }], 1, start), { tabs: [{ volume: 'north', folderId: null }, start], active: 1 });
    assert.deepEqual(tabsPayload({ tabs: [start], active: 0 }), { tabs: [{ volume: 'north', folder_id: 4 }], active_tab: 0 });
});

test('closing a tab keeps the shown one shown, or shows its neighbour', () => {
    const tabs = [{ folderId: 1 }, { folderId: 2 }, { folderId: 3 }];

    assert.equal(withoutTab({ tabs, active: 2 }, 0).active, 1);
    assert.equal(withoutTab({ tabs, active: 0 }, 2).active, 0);
    assert.equal(withoutTab({ tabs, active: 2 }, 2).active, 1);
    assert.deepEqual(withoutTab({ tabs, active: 1 }, 1), { tabs: [tabs[0], tabs[2]], active: 1 });
});

test('tabs open, switch and close, opening the place each time and saving after a pause', async () => {
    const opened = [];
    const saved = [];
    let here = { volume: 'north', folderId: null };
    const tabs = createTabs({ saved: [], activeIndex: 0, start: here, save: async (payload) => saved.push(payload), here: () => here, open: (place) => opened.push(place.folderId) });

    tabs.openTab({ volume: 'north', folderId: 4 });
    tabs.switchTab(0);
    tabs.switchTab(0);
    tabs.closeTab(0);
    assert.deepEqual(opened, [4, null, 4]);
    assert.deepEqual(tabs.store.get(), { tabs: [{ volume: 'north', folderId: 4 }], active: 0 });

    tabs.closeTab(0);
    assert.equal(tabs.store.get().tabs.length, 1);

    here = { volume: 'north', folderId: 7 };
    tabs.rememberActiveTab();
    assert.equal(tabs.store.get().tabs[0].folderId, 7);

    await new Promise((resolve) => setTimeout(resolve, 450));
    assert.deepEqual(saved, [{ tabs: [{ volume: 'north', folder_id: 7 }], active_tab: 0 }]);
});

test('an error names the first message the server sent, else the fallback', () => {
    assert.equal(firstError({ payload: { errors: { name: ['The name is taken.'] }, message: 'Invalid' } }, 'fallback'), 'The name is taken.');
    assert.equal(firstError({ payload: { message: 'The quay is closed.' } }, 'fallback'), 'The quay is closed.');
    assert.equal(firstError(new Error('offline'), 'fallback'), 'fallback');
});

test('a memo recomputes only when an input is another one', () => {
    let runs = 0;
    const count = memo((list) => (runs++, list.length));
    const berths = [1, 2];

    count(berths);
    count(berths);
    count([...berths]);

    assert.equal(runs, 2);
});
