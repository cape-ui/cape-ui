import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nativeGroups, pickedValue } from '../../src/core/selects/nativeSelect.js';

const BERTHS = [
    { value: 4, label: 'Berth 4' },
    { value: true, label: 'Any berth' },
    { value: 'quay', label: 'Open quay' },
];

test('the option hands back its value in its own type', () => {
    assert.equal(pickedValue(BERTHS, '4'), 4);
    assert.equal(pickedValue(BERTHS, 'true'), true);
    assert.equal(pickedValue(BERTHS, 'quay'), 'quay');
});

test('a value no option carries passes through as typed', () => {
    assert.equal(pickedValue(BERTHS, 'slipway'), 'slipway');
    assert.equal(pickedValue([], '7'), '7');
});

test('a disabled entry with deeper ones after it is their heading, any other a locked option', () => {
    const choose = { value: '', label: 'Choose', disabled: true };
    const north = { value: 'north', label: 'North quay', disabled: true };
    const taken = { value: 1, label: 'Berth 1', depth: 1, disabled: true };
    const free = { value: 2, label: 'Berth 2', depth: 1 };
    const anchor = { value: 'anchor', label: 'At anchor' };

    assert.deepEqual(nativeGroups([choose, north, taken, free, anchor]), [choose, { ...north, depth: 0, options: [taken, free] }, anchor]);
    assert.deepEqual(nativeGroups([]), []);
});
