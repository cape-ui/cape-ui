import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTrash, menuPosition } from '../../src/core/filemanager/trash.js';

const ENDPOINTS = { trash: '/harbour/trash', trashRestore: '/harbour/trash/restore', trashPurge: '/harbour/trash/items', trashEmpty: '/harbour/trash' };

function open(agrees = true) {
    let entries = [{ type: 'folder', id: 2, name: 'Tide tables' }, { type: 'file', id: 31, name: 'chart.pdf' }, { type: 'file', id: 32, name: 'jetty.png' }];
    const requests = [];
    const reports = [];
    const asked = [];
    const gone = (body) => (entry) => !(entry.type === 'folder' ? body.folders : body.files).includes(entry.id);
    const http = {
        get: async (url, { params }) => (requests.push(['GET', url, params]), { data: { data: { entries: [...entries], retentionDays: 30 } } }),
        send: async (url, method, body) => {
            requests.push([method, url, body]);
            entries = body ? entries.filter(gone(body)) : [];

            return { data: { data: {} } };
        },
    };
    const settings = { volume: 'north', endpoints: ENDPOINTS };
    const trash = createTrash({
        read: () => settings,
        emit: (name, payload) => reports.push(name === 'toast' ? [name, payload.code, payload.params.count] : [name, payload]),
        http,
        ask: async (code, params) => (asked.push([code, params]), agrees),
    });

    return { trash, settings, requests, reports, asked, selected: () => [...trash.view().selected] };
}

const click = (modifiers = {}) => ({ metaKey: false, ctrlKey: false, shiftKey: false, ...modifiers });
const row = (trash, index) => trash.view().entries[index];

test('loads the entries of the volume and reports how many there are', async () => {
    const { trash, requests, reports } = open();

    assert.equal(trash.view().loading, true);
    await trash.load();

    assert.deepEqual(requests, [['GET', '/harbour/trash', { volume: 'north' }]]);
    assert.equal(trash.view().entries.length, 3);
    assert.equal(trash.view().retentionDays, 30);
    assert.equal(trash.view().loading, false);
    assert.deepEqual(reports, [['count', 3]]);
});

test('a failed load is kept as a state to try again from', async () => {
    const trash = createTrash({ read: () => ({ volume: 'north', endpoints: ENDPOINTS }), emit: () => {}, http: { get: () => Promise.reject(new Error('offline')) }, ask: async () => true });

    await trash.load();

    assert.equal(trash.view().failed, true);
    assert.equal(trash.view().loading, false);
});

test('clicks select one, toggle with the modifier and span a range with shift', async () => {
    const { trash, selected } = open();
    await trash.load();

    trash.rowClick(click(), row(trash, 0));
    trash.rowClick(click({ shiftKey: true }), row(trash, 2));
    assert.deepEqual(selected(), ['folder-2', 'file-31', 'file-32']);

    trash.rowClick(click({ metaKey: true, ctrlKey: true }), row(trash, 1));
    assert.deepEqual(selected(), ['folder-2', 'file-32']);

    trash.clearSelection();
    assert.deepEqual(selected(), []);
});

test('the menu of an unselected row selects it and offers to put back or delete', async () => {
    const { trash, selected } = open();
    await trash.load();

    trash.rowClick(click(), row(trash, 0));
    trash.openMenu({ clientX: 10, clientY: 20 }, row(trash, 1));

    assert.deepEqual(selected(), ['file-31']);
    assert.deepEqual(trash.view().menu.position, { x: 10, y: 20 });
    assert.deepEqual(trash.view().menu.entries.map((entry) => [entry.name, entry.count]), [['restore', 1], [undefined, undefined], ['purge', 1]]);
    assert.deepEqual(menuPosition({ currentTarget: { getBoundingClientRect: () => ({ right: 300, bottom: 80 }) } }, true), { x: 300, y: 80, alignRight: true });

    trash.closeMenu();
    assert.equal(trash.view().menu, null);
});

test('putting back sends the selection, tells the manager and loads again', async () => {
    const { trash, requests, reports } = open();
    await trash.load();

    await trash.restore([row(trash, 1)]);

    assert.deepEqual(requests[1], ['POST', '/harbour/trash/restore', { folders: [], files: [31] }]);
    assert.deepEqual(reports.slice(1), [['toast', 'restored', 1], ['restored', undefined], ['count', 2]]);
    assert.equal(trash.view().busy, false);
});

test('deleting for good asks first and does nothing on a no', async () => {
    const refused = open(false);
    await refused.trash.load();
    await refused.trash.purge([row(refused.trash, 1)]);
    assert.deepEqual(refused.asked, [['purge', { count: 1, name: 'chart.pdf' }]]);
    assert.equal(refused.requests.length, 1);

    const agreed = open();
    await agreed.trash.load();
    await agreed.trash.purge([row(agreed.trash, 1), row(agreed.trash, 2)]);
    assert.deepEqual(agreed.requests[1], ['DELETE', '/harbour/trash/items', { folders: [], files: [31, 32] }]);
    assert.equal(agreed.trash.view().entries.length, 1);
    assert.deepEqual(agreed.reports.at(-2), ['toast', 'purged', undefined]);
});

test('emptying names the number of entries and the volume', async () => {
    const { trash, requests, asked, reports } = open();
    await trash.load();

    await trash.emptyTrash();

    assert.deepEqual(asked, [['empty', { count: 3 }]]);
    assert.deepEqual(requests[1], ['DELETE', '/harbour/trash?volume=north', undefined]);
    assert.deepEqual(reports.at(-1), ['count', 0]);
});

test('a selection that is gone after loading again is dropped', async () => {
    const { trash, settings, selected } = open();
    trash.sync();
    await trash.load();

    trash.rowClick(click(), row(trash, 0));
    trash.rowClick(click({ metaKey: true, ctrlKey: true }), row(trash, 1));
    await trash.restore([row(trash, 1)]);
    assert.deepEqual(selected(), []);

    trash.rowClick(click(), row(trash, 0));
    settings.volume = 'south';
    trash.sync();
    assert.deepEqual(selected(), []);
});
