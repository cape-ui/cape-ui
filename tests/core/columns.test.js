import assert from 'node:assert/strict';
import { test } from 'node:test';
import { columnDeviationsFromDefaults, createColumnPicker, resolveColumnKeys, shownColumnCount, toggledColumnKeys, visibleColumnKeys } from '../../src/core/datagrid/columns.js';

const COLUMNS = [
    { key: 'name', default: true, locked: true },
    { key: 'berth', default: true },
    { key: 'draught', span: 2 },
    { key: 'tide', default: true },
];

function harbourTable(cols) {
    const table = { state: { cols }, synced: 0, syncUrl: () => { table.synced++; } };

    return table;
}

test('the keys asked for come in registry order with locked columns included', () => {
    assert.deepEqual(resolveColumnKeys(COLUMNS, 'tide,draught'), ['name', 'draught', 'tide']);
    assert.deepEqual(resolveColumnKeys(COLUMNS, ''), ['name', 'berth', 'tide']);
});

test('a choice is stored as its deviations and read back', () => {
    const deviations = columnDeviationsFromDefaults(COLUMNS, ['name', 'draught', 'tide']);

    assert.equal(deviations, '-berth,draught');
    assert.deepEqual(visibleColumnKeys(COLUMNS, deviations), ['name', 'draught', 'tide']);
    assert.deepEqual(visibleColumnKeys(COLUMNS, 'name,berth'), ['name', 'berth']);
});

test('a locked column cannot be switched, any other toggles', () => {
    assert.equal(toggledColumnKeys(COLUMNS, ['name', 'berth'], COLUMNS[0]), null);
    assert.deepEqual(toggledColumnKeys(COLUMNS, ['name', 'berth'], COLUMNS[2]), ['name', 'berth', 'draught']);
    assert.deepEqual(toggledColumnKeys(COLUMNS, ['name', 'berth'], COLUMNS[1]), ['name']);
    assert.equal(shownColumnCount(COLUMNS, ['name', 'tide', 'gone']), 2);
});

test('a picker opens with the remembered choice, or the shared one when a link brought it', () => {
    const remembered = createColumnPicker(COLUMNS, { remembered: '-tide' });
    const shared = createColumnPicker(COLUMNS, { remembered: '-tide', shared: 'draught' });

    assert.equal(remembered.startValue, 'name,berth');
    assert.equal(remembered.defaultValue, 'name,berth,tide');
    assert.equal(shared.startValue, 'name,draught');
    assert.deepEqual(remembered.view().keys, ['name', 'berth']);
    assert.equal(remembered.view().changed, true);
});

test('a connected picker reads the table and writes state, address and memory', () => {
    const stored = [];
    const picker = createColumnPicker(COLUMNS, { remember: (value) => stored.push(value) });
    const table = harbourTable(picker.startValue);

    picker.connect(table);
    picker.set(['draught', 'berth']);

    assert.equal(table.state.cols, 'name,berth,draught');
    assert.equal(table.synced, 1);
    assert.deepEqual(stored, ['draught,-tide']);
    assert.equal(picker.view().span, 4);
    assert.equal(picker.view().changed, true);

    picker.reset();
    assert.equal(table.state.cols, 'name,berth,tide');
    assert.equal(picker.view().changed, false);
});
