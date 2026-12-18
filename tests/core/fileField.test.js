import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFileField, formatBytes, listFiles } from '../../src/core/forms/fileField.js';

const CHART = { name: 'harbour-chart.pdf', size: 2400 };
const TIDES = { name: 'tide-table.csv', size: 310 };

function mount(overrides = {}) {
    const settings = { modelValue: null, multiple: false, disabled: false, ...overrides };
    const emitted = [];
    const input = { value: 'C:\\fakepath\\harbour-chart.pdf', clicked: 0, click() { this.clicked += 1; } };
    const field = createFileField({ read: () => settings, emit: (name, value) => emitted.push([name, value]), elements: { input: () => input } });

    return { field, settings, emitted, input };
}

test('sizes read in the unit that fits', () => {
    assert.equal(formatBytes(undefined), '');
    assert.equal(formatBytes(0), '0 B');
    assert.equal(formatBytes(2400), '2 KB');
    assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');
});

test('one file, a list and nothing all become a list', () => {
    assert.deepEqual(listFiles(null), []);
    assert.deepEqual(listFiles(CHART), [CHART]);
    assert.deepEqual(listFiles([CHART, TIDES]), [CHART, TIDES]);
});

test('a single field keeps the first file and shows it without a model', () => {
    const { field, emitted } = mount();

    field.select({ target: { files: [CHART, TIDES] } });

    assert.deepEqual(emitted, [['update:modelValue', CHART], ['change', CHART]]);
    assert.deepEqual(field.view().files, [CHART]);
    assert.equal(field.view().state, 'filled');
});

test('dragging marks the zone and a drop takes the files', () => {
    const { field, emitted } = mount({ multiple: true });
    const files = [CHART, TIDES];

    field.dragOver({ preventDefault() {} });
    assert.equal(field.view().state, 'dragging');

    field.drop({ dataTransfer: { files } });

    assert.equal(field.view().state, 'filled');
    assert.deepEqual(emitted, [['update:modelValue', files], ['change', files]]);
});

test('a locked field takes neither a drop nor a click', () => {
    const { field, emitted, input } = mount({ disabled: true });

    field.dragOver({ preventDefault() {} });
    field.drop({ dataTransfer: { files: [CHART] } });
    field.openPicker();

    assert.equal(field.view().state, 'empty');
    assert.deepEqual(emitted, []);
    assert.equal(input.clicked, 0);
});

test('removing the file of a single field clears it', () => {
    const { field, emitted } = mount();

    field.select({ target: { files: [CHART] } });
    field.removeAt(0);

    assert.deepEqual(emitted.slice(2), [['update:modelValue', null], ['change', null]]);
    assert.deepEqual(field.view().files, []);
});

test('a model reset to null forgets the cached file and empties the input', () => {
    const { field, settings, input } = mount();

    field.select({ target: { files: [CHART] } });
    settings.modelValue = CHART;
    field.sync();
    settings.modelValue = null;
    field.sync();

    assert.deepEqual(field.view().files, []);
    assert.equal(input.value, '');
});
