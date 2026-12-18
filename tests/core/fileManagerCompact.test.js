import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMPACT_WIDTH, isCompact, trailAbove } from '../../src/core/filemanager/compact.js';

test('the phone form starts below the width of a small tablet, measured on the manager', () => {
    assert.equal(COMPACT_WIDTH, 768);
    assert.equal(isCompact(402), true);
    assert.equal(isCompact(767), true);
    assert.equal(isCompact(768), false);
});

test('the line under the folder name names the places above it', () => {
    const path = [{ id: 1, name: 'Projects' }, { id: 4, name: 'Harbour café' }];

    assert.equal(trailAbove('Shared', path, false), 'Shared › Projects');
    assert.equal(trailAbove('Shared', path.slice(0, 1), false), 'Shared');
    assert.equal(trailAbove('Shared', [], false), '');
    assert.equal(trailAbove('Shared', path, true), 'Shared');
});
