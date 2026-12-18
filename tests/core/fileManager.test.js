import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFileManager } from '../../src/core/filemanager/fileManager.js';

const ENDPOINTS = {
    contents: '/harbour/contents', folders: '/harbour/folders', search: '/harbour/search', view: '/harbour/view', preferences: '/harbour/preferences',
    foldersStore: '/harbour/folders', foldersStoreWithItems: '/harbour/folders/with-items', foldersRename: '/harbour/folders/__ID__', filesUpdate: '/harbour/files/__ID__',
    filesStore: '/harbour/files', itemsMove: '/harbour/items/move', itemsCopy: '/harbour/items/copy', itemsEstimate: '/harbour/items/estimate',
    itemsDestroy: '/harbour/items', itemsZip: '/harbour/items/zip', trashRestore: '/harbour/trash/restore',
};

const VIEW = { mode: 'list', tileSize: 160, sortBy: 'name', sortDirection: 'asc' };

function createHarbour() {
    const folders = [{ type: 'folder', id: 1, parentId: null, name: 'Berths' }, { type: 'folder', id: 2, parentId: null, name: 'Tide tables' }, { type: 'folder', id: 3, parentId: 1, name: 'North quay' }];
    let files = [{ type: 'file', id: 11, folderId: null, name: 'pilot.txt', size: 40 }, { type: 'file', id: 12, folderId: 1, name: 'berth 4.pdf', size: 900, isPdf: true, url: '/f/12' }, { type: 'file', id: 13, folderId: 3, name: 'ketch.txt', size: 5 }];
    let trashed = [];
    let nextId = 100;
    const requests = [];
    const estimate = { files: 1, bytes: 10, remote: false };

    const pathTo = (folderId) => (folderId === null ? [] : [...pathTo(folders.find((folder) => folder.id === folderId).parentId), { id: folderId, name: folders.find((folder) => folder.id === folderId).name }]);
    const contentsOf = (folderId) => ({
        volume: 'north', canWrite: true, folderId, path: pathTo(folderId), view: { ...VIEW },
        folders: folders.filter((folder) => folder.parentId === folderId).map((folder) => ({ ...folder })),
        files: files.filter((file) => file.folderId === folderId).map((file) => ({ ...file })),
    });
    const tree = () => [{ key: 'north', name: 'North harbour', canWrite: true, trashCount: trashed.length, folders: folders.map((folder) => ({ id: folder.id, parentId: folder.parentId, name: folder.name, depth: folder.parentId ? 1 : 0 })) }];
    const answer = (data) => Promise.resolve({ data: { data } });

    const writes = {
        'POST /harbour/items/estimate': () => estimate,
        'POST /harbour/folders': (body) => {
            const folder = { type: 'folder', id: nextId++, parentId: body.parent_id, name: 'New folder' };
            folders.push(folder);

            return { folder };
        },
        'PUT /harbour/items/move': (body) => {
            const origins = files.filter((file) => body.files.includes(file.id)).map((file) => ({ type: 'file', id: file.id, volume: 'north', folderId: file.folderId }));
            files = files.map((file) => (body.files.includes(file.id) ? { ...file, folderId: body.target_id } : file));

            return { moved: origins.length, origins };
        },
        'POST /harbour/items/copy': (body) => {
            const copies = files.filter((file) => body.files.includes(file.id)).map((file) => ({ ...file, id: nextId++, folderId: body.target_id }));
            files = [...files, ...copies];

            return { copied: copies.length, copies: { folders: [], files: copies.map((file) => file.id) } };
        },
        'DELETE /harbour/items': (body) => {
            trashed = files.filter((file) => body.files.includes(file.id));
            files = files.filter((file) => !body.files.includes(file.id));

            return { trashed: trashed.length };
        },
        'POST /harbour/trash/restore': () => {
            files = [...files, ...trashed];
            trashed = [];

            return { restored: true };
        },
        'POST /harbour/files': () => ({ uploaded: 1 }),
    };

    function send(url, method, body) {
        requests.push({ method, url, body });

        const renamed = /^\/harbour\/(folders|files)\/(\d+)$/.exec(url);

        if (method === 'PUT' && renamed) {
            const list = renamed[1] === 'folders' ? folders : files;
            list.find((entry) => entry.id === Number(renamed[2])).name = body.name;

            return answer({});
        }

        return answer(writes[`${method} ${url}`]?.(body) ?? { saved: true });
    }

    function get(url, { params = {} } = {}) {
        requests.push({ method: 'GET', url, params });

        if (url === ENDPOINTS.folders) {
            return answer({ volumes: tree() });
        }

        if (url === ENDPOINTS.search) {
            return answer({ folders: [], files: files.filter((file) => file.name.includes(params.q)).map((file) => ({ ...file, parentId: file.folderId, path: pathTo(file.folderId).map((step) => step.name) })), contentFiles: [] });
        }

        return answer(contentsOf(params.folder ?? null));
    }

    return { get, send, requests, contentsOf, tree, estimate };
}

function open(overrides = {}) {
    const harbour = createHarbour();
    const settings = {
        pageUrl: '/files', endpoints: ENDPOINTS, embedded: true, mayTransfer: false,
        initial: { contents: harbour.contentsOf(null), volumes: harbour.tree(), fileId: null, preview: false },
        preferences: { tabs: [], activeTab: 0, infoWidth: 288, infoOpen: true, treeWidth: 224 },
        paneWidths: { info: { min: 240, max: 640, default: 288 }, tree: { min: 160, max: 480, default: 224 } },
        ...overrides,
    };
    const toasts = [];
    const asked = [];
    const manager = createFileManager({
        read: () => settings,
        emit: (name, report) => toasts.push(report.code),
        http: harbour,
        ask: async (code) => (asked.push(code), false),
        afterRender: (callback) => callback(),
    });

    return { manager, harbour, toasts, asked, names: () => manager.view().rows.map((row) => row.item.name) };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
const click = (modifiers = {}) => ({ metaKey: false, ctrlKey: false, shiftKey: false, ...modifiers });
const item = (manager, name) => manager.view().items.find((candidate) => candidate.name === name);

test('starts on the folder it was given without asking for it', () => {
    const { manager, harbour, names } = open();
    const view = manager.view();

    assert.deepEqual(names(), ['Berths', 'Tide tables', 'pilot.txt']);
    assert.equal(view.folderName, 'North harbour');
    assert.equal(view.location, 'North harbour');
    assert.equal(view.totalCount, 3);
    assert.equal(view.canGoBack, false);
    assert.deepEqual(view.tabs, [{ volume: 'north', folderId: null }]);
    assert.deepEqual(harbour.requests, []);
    manager.destroy();
});

test('opens a folder, remembers it in the tab and can be asked for the way back', async () => {
    const { manager, harbour, names } = open();

    await manager.openFolder(1);

    assert.deepEqual(names(), ['North quay', 'berth 4.pdf']);
    assert.equal(manager.view().folderName, 'Berths');
    assert.equal(manager.view().canGoBack, true);
    assert.deepEqual(manager.view().tabs, [{ volume: 'north', folderId: 1 }]);
    assert.deepEqual(harbour.requests[0], { method: 'GET', url: '/harbour/contents', params: { volume: 'north', folder: 1 } });

    await manager.openFolder(1);
    assert.equal(harbour.requests.filter((request) => request.params?.folder === 1).length, 1);
    manager.destroy();
});

test('clicks select one, toggle with the modifier and span a range with shift', () => {
    const { manager } = open();
    const mod = click({ metaKey: true, ctrlKey: true });

    manager.itemClick(click(), item(manager, 'Berths'));
    assert.deepEqual([...manager.view().selected], ['folder-1']);
    assert.equal(manager.view().singleFile, null);

    manager.itemClick(click({ shiftKey: true }), item(manager, 'pilot.txt'));
    assert.deepEqual([...manager.view().selected], ['folder-1', 'folder-2', 'file-11']);
    assert.equal(manager.view().selectedSize, 40);

    manager.itemClick(mod, item(manager, 'Tide tables'));
    assert.deepEqual([...manager.view().selected], ['folder-1', 'file-11']);

    manager.paneClick();
    assert.equal(manager.view().selectedItems.length, 0);
    manager.destroy();
});

test('a selected file names its place and opens in the preview', () => {
    const { manager } = open();

    manager.openItem(item(manager, 'pilot.txt'));

    assert.equal(manager.view().singleFile.id, 11);
    assert.equal(manager.view().quickLookOpen, true);
    manager.closeQuickLook();
    assert.equal(manager.view().quickLookOpen, false);
    manager.destroy();
});

test('unfolding a folder in the list shows its level and folds away again', async () => {
    const { manager, names } = open();

    await manager.toggleExpand(item(manager, 'Berths'));
    assert.deepEqual(names(), ['Berths', 'North quay', 'berth 4.pdf', 'Tide tables', 'pilot.txt']);
    assert.equal(manager.view().rows[2].depth, 1);

    manager.itemClick(click(), item(manager, 'berth 4.pdf'));
    assert.equal(manager.view().location, 'North harbour › Berths');

    manager.toggleExpand(item(manager, 'Berths'));
    assert.deepEqual(names(), ['Berths', 'Tide tables', 'pilot.txt']);
    manager.destroy();
});

test('sorting and the view mode are saved for the folder', () => {
    const { manager, harbour, names } = open();

    manager.sortBy('name');
    assert.deepEqual(names(), ['Tide tables', 'Berths', 'pilot.txt']);
    manager.setMode('grid');
    manager.setTileSize(200);

    assert.deepEqual(manager.view().listing, { mode: 'grid', tileSize: 200, sortBy: 'name', sortDirection: 'desc' });
    assert.deepEqual(harbour.requests.at(-1), { method: 'PUT', url: '/harbour/view', body: { volume: 'north', folder_id: null, mode: 'grid', tile_size: 160, sort_by: 'name', sort_direction: 'desc' } });
    manager.destroy();
});

test('typing filters by name at once and asks the server after a pause', async () => {
    const { manager, harbour, names } = open();

    manager.setQuery('ketch');
    assert.deepEqual(names(), []);
    assert.equal(manager.view().searching, false);

    await new Promise((resolve) => setTimeout(resolve, 230));

    assert.equal(manager.view().searching, true);
    assert.equal(manager.view().searchTerm, 'ketch');
    assert.deepEqual(manager.view().rows.map((row) => [row.item.name, row.path, row.group]), [['ketch.txt', ['Berths', 'North quay'], 'names']]);
    assert.deepEqual(harbour.requests.at(-1).params, { q: 'ketch', volume: 'north', folder: null });

    manager.setQuery('');
    assert.equal(manager.view().searching, false);
    manager.destroy();
});

test('copies a file and pastes it into another folder, offering to take it back', async () => {
    const { manager, harbour, toasts, names } = open();

    manager.copyToClipboard([item(manager, 'pilot.txt')]);
    assert.deepEqual(toasts, ['copied']);
    assert.deepEqual(manager.view().clipboard, { volume: 'north', items: [{ type: 'file', id: 11, name: 'pilot.txt' }] });

    await manager.openFolder(2);
    await manager.paste(2, 'north');

    assert.deepEqual(names(), ['pilot.txt']);
    assert.deepEqual(manager.view().undoNotice.message, { code: 'copied', params: { count: 1, name: 'pilot.txt', place: 'Tide tables' } });
    assert.ok(harbour.requests.some((request) => request.url === '/harbour/items/copy' && request.body.target_id === 2));

    await manager.undoLast();
    assert.deepEqual(names(), []);
    assert.equal(toasts.at(-1), 'undone');
    manager.destroy();
});

test('a costly move waits for an answer and stays undone when it is no', async () => {
    const { manager, harbour, asked } = open();

    Object.assign(harbour.estimate, { remote: true, files: 40 });
    manager.copyToClipboard([item(manager, 'pilot.txt')]);
    await manager.paste(1, 'north', { moving: true });

    assert.deepEqual(asked, ['cloudCost']);
    assert.equal(harbour.requests.some((request) => request.url === '/harbour/items/move'), false);
    assert.notEqual(manager.view().clipboard, null);
    manager.destroy();
});

test('moves to the trash, clears the selection and brings it back on undo', async () => {
    const { manager, harbour, names } = open();

    manager.itemClick(click(), item(manager, 'pilot.txt'));
    await manager.remove(manager.view().selectedItems);

    assert.deepEqual(names(), ['Berths', 'Tide tables']);
    assert.equal(manager.view().selected.size, 0);
    assert.deepEqual(manager.view().undoNotice.message, { code: 'trashed', params: { count: 1, name: 'pilot.txt' } });

    await manager.undoLast();
    assert.deepEqual(names(), ['Berths', 'Tide tables', 'pilot.txt']);
    assert.deepEqual(harbour.requests.find((request) => request.url === '/harbour/trash/restore').body, { folders: [], files: [11] });
    manager.destroy();
});

test('a new folder is selected and opened for naming, and the rename can be undone', async () => {
    const { manager, harbour, names } = open();

    await manager.createFolder();
    assert.equal(manager.view().renamingKey, 'folder-100');
    assert.deepEqual([...manager.view().selected], ['folder-100']);

    await manager.saveRename(item(manager, 'New folder'), 'Slipways');
    assert.equal(manager.view().renamingKey, null);
    assert.deepEqual(names(), ['Berths', 'Slipways', 'Tide tables', 'pilot.txt']);
    assert.equal(manager.view().infoVersion, 1);

    await manager.undoLast();
    assert.deepEqual(harbour.requests.filter((request) => request.url === '/harbour/folders/100').map((request) => request.body.name), ['Slipways', 'New folder']);
    manager.destroy();
});

test('tabs open on a place, switch back and close', async () => {
    const { manager, names } = open();

    manager.openTab({ volume: 'north', folderId: 1 });
    await settle();
    assert.equal(manager.view().activeTab, 1);
    assert.equal(manager.tabLabel(manager.view().tabs[1]), 'Berths');
    assert.equal(manager.tabLabel(manager.view().tabs[0]), 'North harbour');
    assert.deepEqual(names(), ['North quay', 'berth 4.pdf']);

    manager.switchTab(0);
    await settle();
    assert.deepEqual(names(), ['Berths', 'Tide tables', 'pilot.txt']);

    manager.closeTab(1);
    assert.equal(manager.view().tabs.length, 1);
    manager.destroy();
});

test('the context menu of a file lists what can be done with it, by name', () => {
    const { manager } = open();
    const event = { clientX: 30, clientY: 40 };

    manager.itemContextMenu(event, item(manager, 'pilot.txt'));

    assert.deepEqual([...manager.view().selected], ['file-11']);
    assert.deepEqual(manager.view().menu.position, { x: 30, y: 40 });
    assert.deepEqual(manager.view().menu.entries.map((entry) => entry.name ?? '-'), ['preview', 'download', '-', 'copy', '-', 'rename', 'moveTo', 'newFolderWithItems', '-', 'trash']);

    manager.copyToClipboard([item(manager, 'pilot.txt')]);
    manager.backgroundContextMenu(event);
    assert.equal(manager.view().selected.size, 0);
    assert.deepEqual(manager.view().menu.entries.slice(0, 3).map((entry) => [entry.name, entry.count, entry.disabled]), [['paste', 1, false], ['moveHere', 1, false], [undefined, undefined, undefined]]);
    assert.equal(manager.view().menu.entries.find((entry) => entry.name === 'sort' && entry.column === 'name').checked, true);

    manager.closeMenu();
    assert.equal(manager.view().menu, null);
    manager.destroy();
});

test('uploads report their progress and say where the files went', async () => {
    const { manager, harbour, toasts } = open();
    const progress = [];
    const entries = Array.from({ length: 25 }, (unused, index) => ({ file: new Blob([String(index)]), path: '' }));

    manager.subscribe(() => progress.push(manager.view().uploadProgress?.done));
    await manager.upload(entries, 1);

    assert.deepEqual([...new Set(progress.filter((done) => done !== undefined))], [0, 20, 25]);
    assert.equal(manager.view().uploading, false);
    assert.equal(harbour.requests.filter((request) => request.url === '/harbour/files').length, 2);
    assert.ok(toasts.includes('uploaded'));
    manager.destroy();
});

test('a file changed in the details column shows its new figures in the list', () => {
    const { manager } = open();
    const before = manager.view().rows;

    manager.fileChanged({ id: 11, name: 'pilot.txt', commentCount: 3, updatedAt: '2026-04-01T00:00:00+00:00' });

    assert.notEqual(manager.view().rows, before);
    assert.equal(item(manager, 'pilot.txt').commentCount, 3);
    manager.destroy();
});

test('the side columns follow the room and the details column can be hidden', () => {
    const { manager, harbour } = open();

    manager.setTreeWidth(900);
    assert.equal(manager.view().shownTreeWidth, 480);

    manager.toggleInfo();
    assert.equal(manager.view().infoOpen, false);
    assert.deepEqual(harbour.requests.at(-1).body, { info_open: false });

    manager.savePaneWidth('tree');
    assert.deepEqual(harbour.requests.at(-1).body, { tree_width: 480 });
    manager.destroy();
});

test('a refused name reopens the field with what was typed and says why, without a notice at the edge', async () => {
    const { manager, harbour, toasts } = open();
    const send = harbour.send;

    harbour.send = (url, method, body) => (method === 'PUT' && body?.name === 'tides.txt' ? Promise.reject({ payload: { message: 'The name is already taken' } }) : send(url, method, body));

    const pilot = item(manager, 'pilot.txt');

    manager.startRename(pilot);
    await manager.saveRename(pilot, 'tides.txt');

    assert.equal(manager.view().renamingKey, 'file-11');
    assert.equal(manager.view().renameDraft, 'tides.txt');
    assert.deepEqual(manager.view().renameError, { name: 'pilot.txt', detail: 'The name is already taken' });
    assert.deepEqual(toasts, []);

    manager.cancelRename();
    assert.equal(manager.view().renameError, null);
    assert.equal(manager.view().renameDraft, '');
    manager.destroy();
});
