import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMultiSelect, selectEntries, valuesAfterToggle, chosenKeys } from '../../src/core/selects/multiSelect.js';
import { previewNames, shortenName } from '../../src/core/selects/pickPreview.js';

const BOATS = [
    { value: 1, label: 'Kittiwake', length: 9 },
    { value: 2, label: 'Guillemot of the northern skerries' },
    { value: 3, label: 'Tern' },
    { value: 4, label: 'Petrel' },
    { value: 5 },
];

function mount(overrides = {}) {
    const settings = { modelValue: [], options: BOATS, placeholder: 'Boats', previewLimit: 3, previewChars: 14, variant: 'filter', menuWidth: 'trigger', menuMinWidth: null, ...overrides };
    const emitted = [];
    const select = createMultiSelect({
        read: () => settings,
        emit: (name, values) => {
            emitted.push([name, values]);
            settings.modelValue = values;
        },
    });

    return { select, settings, emitted };
}

test('a map and a list both become entries with a label', () => {
    assert.deepEqual(selectEntries({ a: 'Alpha pier', b: 7 }), [{ value: 'a', label: 'Alpha pier' }, { value: 'b', label: '7' }]);
    assert.deepEqual(selectEntries(BOATS)[0], { value: 1, label: 'Kittiwake', length: 9 });
    assert.equal(selectEntries(BOATS)[4].label, '5');
});

test('ticking keeps the order the options are offered in', () => {
    const { select, emitted } = mount();

    select.toggle(3);
    select.toggle(1);
    assert.deepEqual(emitted.map(([, values]) => values), [[3], [1, 3]]);

    select.toggle('3');
    assert.deepEqual(emitted.at(-1), ['update:modelValue', [1]]);
});

test('a value held as text still counts as the same pick', () => {
    assert.deepEqual(valuesAfterToggle(selectEntries(BOATS), chosenKeys(['1', 4]), 4), [1]);
});

test('the trigger names the first picks, shortened, and trails off', () => {
    const { select } = mount({ modelValue: [4, 2, 1, 3] });

    assert.equal(select.view().label, 'Kittiwake, Guillemot of t…, Tern …');
    assert.equal(select.view().count, 4);
    assert.equal(select.view().state, 'set');
});

test('nothing picked shows the placeholder', () => {
    const { select } = mount();

    assert.equal(select.view().label, 'Boats');
    assert.equal(select.view().state, 'empty');
});

test('opening, closing and clearing', () => {
    const { select, emitted } = mount({ modelValue: [2] });

    select.toggleOpen();
    assert.equal(select.view().state, 'open');
    assert.equal(select.isChosen({ value: '2' }), true);

    select.clear();
    assert.deepEqual(emitted, [['update:modelValue', []]]);
    assert.equal(select.view().open, true);

    select.close();
    assert.equal(select.view().state, 'empty');
});

test('the width of the list follows the settings', () => {
    assert.equal(mount().select.view().menuWidth, 288);
    assert.equal(mount({ menuWidth: 'content' }).select.view().menuWidth, null);
    assert.equal(mount({ menuWidth: 340 }).select.view().menuWidth, 340);
});

test('names are cut, never below four characters, and the line trails off', () => {
    assert.equal(shortenName('Guillemot', 2), 'Guil…');
    assert.equal(shortenName('Tern', 4), 'Tern');
    assert.equal(shortenName('North quay', 6), 'North…');
    assert.equal(previewNames(['Tern', 'Petrel'], { previewLimit: 0, previewChars: 14 }), 'Tern …');
    assert.equal(previewNames(['Tern', 'Petrel'], { previewLimit: 2, previewChars: 14 }), 'Tern, Petrel');
});
