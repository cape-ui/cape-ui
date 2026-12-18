import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInlineName, nameToSave, selectionEnd } from '../../src/core/filemanager/inlineName.js';

function edit(value, selectBaseName = false) {
    const emitted = [];
    const selections = [];
    const input = { focus: () => selections.push('focus'), setSelectionRange: (start, end) => selections.push([start, end]) };
    const field = createInlineName({ read: () => ({ value, selectBaseName }), emit: (...report) => emitted.push(report), elements: { input: () => input }, afterRender: (callback) => callback() });

    return { field, emitted, selections };
}

test('the extension stays outside the selection when asked', () => {
    assert.equal(selectionEnd('tide-table.pdf', true), 10);
    assert.equal(selectionEnd('tide-table.pdf', false), 14);
    assert.equal(selectionEnd('.mooring', true), 8);
    assert.equal(selectionEnd('Berths', true), 6);
});

test('an empty or unchanged name is nothing to save', () => {
    assert.equal(nameToSave('  ', 'Berths'), null);
    assert.equal(nameToSave(' Berths ', 'Berths'), null);
    assert.equal(nameToSave(' Slipways ', 'Berths'), 'Slipways');
});

test('takes the focus with the base name selected once it is drawn', () => {
    const { field, selections } = edit('tide-table.pdf', true);

    field.mount();

    assert.deepEqual(selections, ['focus', [0, 10]]);
});

test('saves a new name once, however often it is asked to', () => {
    const { field, emitted } = edit('Berths');

    field.setDraft(' Slipways ');
    assert.equal(field.view().draft, ' Slipways ');
    field.save();
    field.save();

    assert.deepEqual(emitted, [['save', 'Slipways']]);
});

test('an unchanged name cancels, and so does leaving after a cancel', () => {
    const untouched = edit('Berths');
    untouched.field.save();
    assert.deepEqual(untouched.emitted, [['cancel']]);

    const left = edit('Berths');
    left.field.setDraft('Slipways');
    left.field.cancel();
    left.field.save();
    assert.deepEqual(left.emitted, [['cancel']]);
});

test('a field reopened after a refusal starts with the name that was tried and saves it again', () => {
    const emitted = [];
    const selections = [];
    const input = { focus() {}, setSelectionRange: (start, end) => selections.push([start, end]) };
    const field = createInlineName({ read: () => ({ value: 'pilot.txt', draft: 'tides.txt', selectBaseName: true }), emit: (...report) => emitted.push(report), elements: { input: () => input }, afterRender: (callback) => callback() });

    field.mount();
    assert.equal(field.view().draft, 'tides.txt');
    assert.deepEqual(selections, [[0, 5]]);

    field.save();
    assert.deepEqual(emitted, [['save', 'tides.txt']]);
});
