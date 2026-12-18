import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMoveTargets, decodeTarget, encodeTarget, targetOptions } from '../../src/core/filemanager/moveTargets.js';

const VOLUMES = [
    { key: 'north', name: 'North harbour', folders: [{ id: 1, name: 'Berths', depth: 0 }, { id: 3, name: 'North quay', depth: 1 }, { id: 2, name: 'Tide tables', depth: 0 }] },
    { key: 'south', name: 'South harbour', folders: [{ id: 9, name: 'Slipways', depth: 0 }] },
];

test('a destination is written as volume and folder and read back', () => {
    assert.equal(encodeTarget('north', null), 'north:');
    assert.deepEqual(decodeTarget('north:'), { volume: 'north', folderId: null });
    assert.deepEqual(decodeTarget(encodeTarget('north', 3)), { volume: 'north', folderId: 3 });
});

test('only the folders of the current volume are offered, without the ones being moved', () => {
    const options = targetOptions(VOLUMES, 'north', [{ type: 'folder', id: 2 }, { type: 'file', id: 1 }]);

    assert.deepEqual(options.map((option) => [option.value, option.label, option.depth]), [['north:', 'North harbour', 0], ['north:1', ' Berths', 1], ['north:3', '  North quay', 2]]);
});

test('opening picks the top of the volume and loads the tree, submitting reports the place', async () => {
    const settings = { open: true, items: [], foldersUrl: '/harbour/folders', currentVolume: 'north' };
    const submitted = [];
    const dialog = createMoveTargets({ read: () => settings, emit: (name, place) => submitted.push(place), http: { get: async () => ({ data: { data: { volumes: VOLUMES } } }) } });

    settings.open = false;
    dialog.sync();
    assert.deepEqual(dialog.view(), { target: '', failed: false, options: [] });

    settings.open = true;
    dialog.sync();
    await new Promise((resolve) => setTimeout(resolve));
    assert.equal(dialog.view().target, 'north:');
    assert.equal(dialog.view().options.length, 4);

    dialog.setTarget('north:3');
    dialog.submit();
    assert.deepEqual(submitted, [{ volume: 'north', folderId: 3 }]);
});

test('a tree that could not be loaded leaves an empty list and says so, without an error left unhandled', async () => {
    const settings = { open: false, items: [], foldersUrl: '/harbour/folders', currentVolume: 'north' };
    const dialog = createMoveTargets({ read: () => settings, emit() {}, http: { get: async () => { throw new Error('harbour office closed'); } } });

    settings.open = true;
    dialog.sync();
    await new Promise((resolve) => setTimeout(resolve));

    assert.equal(dialog.view().failed, true);
    assert.deepEqual(dialog.view().options, []);
});

test('trying again after a failure loads the tree', async () => {
    const settings = { open: false, items: [], foldersUrl: '/harbour/folders', currentVolume: 'north' };
    let closed = true;
    const dialog = createMoveTargets({ read: () => settings, emit() {}, http: { get: async () => {
        if (closed) {
            throw new Error('harbour office closed');
        }

        return { data: { data: { volumes: VOLUMES } } };
    } } });

    settings.open = true;
    dialog.sync();
    await new Promise((resolve) => setTimeout(resolve));
    assert.equal(dialog.view().failed, true);

    closed = false;
    await dialog.load();

    assert.equal(dialog.view().failed, false);
    assert.equal(dialog.view().options.length, 4);
});
