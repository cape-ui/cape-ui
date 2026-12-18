import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCombobox } from '../../src/core/selects/combobox.js';

const HARBOURS = [
    { value: 'north', label: 'North quay', disabled: true },
    { value: 'n1', label: 'Berth 1', depth: 1 },
    { value: 'n2', label: 'Berth 2', depth: 1 },
    { value: 'south', label: 'South quay', disabled: true },
    { value: 's7', label: 'Slipway 7', depth: 1 },
];

function mount(overrides = {}) {
    const settings = { modelValue: 0, options: HARBOURS, emptyValue: 0, searchable: true, disabled: false, selectedLabel: '', fetchOptions: null, fetchDelay: 0, searchValues: false, maxOptions: 60, keepAncestors: false, variant: 'field', menuWidth: 'trigger', menuMinWidth: null, ...overrides };
    const emitted = [];
    const combobox = createCombobox({
        read: () => settings,
        emit: (name, value) => {
            emitted.push(value);
            settings.modelValue = value;
        },
        afterRender: (callback) => callback(),
    });

    return { combobox, settings, emitted };
}

const key = (name) => ({ key: name, preventDefault() {} });

test('without a value nothing is picked, whatever stands for that', () => {
    ['', 0, null, 'none'].forEach((emptyValue) => {
        assert.equal(mount({ modelValue: undefined, emptyValue }).combobox.view().state, 'empty');
    });
});

test('opens, picks with the keyboard past a heading and closes', () => {
    const { combobox, emitted } = mount();

    combobox.toggle();
    assert.equal(combobox.view().state, 'open');

    combobox.keydown(key('ArrowDown'));
    assert.equal(combobox.view().highlighted, 1);

    combobox.keydown(key('ArrowDown'));
    combobox.keydown(key('ArrowDown'));
    assert.equal(combobox.view().highlighted, 4);

    combobox.keydown(key('Enter'));
    assert.deepEqual(emitted, ['s7']);
    assert.equal(combobox.view().open, false);
    assert.equal(combobox.view().state, 'set');
    assert.equal(combobox.view().selectedName, 'Slipway 7');
});

test('a heading is never picked', () => {
    const { combobox, emitted } = mount();

    combobox.toggle();
    combobox.select('north');

    assert.deepEqual(emitted, []);
    assert.equal(combobox.view().open, true);
});

test('typing narrows the list and resets the highlight', () => {
    const { combobox } = mount();

    combobox.toggle();
    combobox.highlight(2);
    combobox.setQuery('slip');

    assert.deepEqual(combobox.view().options.map((option) => option.value), ['s7']);
    assert.equal(combobox.view().highlighted, 0);
});

test('a search in a tree keeps the entry a match sits under', () => {
    const { combobox } = mount({ keepAncestors: true });

    combobox.toggle();
    combobox.setQuery('slip');

    assert.deepEqual(combobox.view().options.map((option) => option.value), ['south', 's7']);
});

test('clearing emits the empty value', () => {
    const { combobox, emitted } = mount({ modelValue: 'n1', emptyValue: null });

    assert.equal(combobox.view().hasValue, true);
    combobox.clear();

    assert.deepEqual(emitted, [null]);
    assert.equal(combobox.view().hasValue, false);
});

test('a disabled select does not open', () => {
    const { combobox } = mount({ disabled: true });

    combobox.toggle();

    assert.equal(combobox.view().open, false);
});

test('without a search box the list opens on the set value and jumps to typed letters', () => {
    const { combobox } = mount({ searchable: false, modelValue: 'n2' });

    combobox.toggle();
    assert.equal(combobox.view().highlighted, 2);

    combobox.keydown(key('s'));
    assert.equal(combobox.view().highlighted, 4);
    combobox.destroy();
});

test('options fetched while typing replace the list and tell every listener', async () => {
    const { combobox } = mount({ fetchOptions: async (query) => [{ value: 'x', label: `Found ${query}` }] });
    let changes = 0;

    combobox.subscribe(() => {
        changes++;
    });
    combobox.toggle();
    combobox.setQuery('pier');

    assert.equal(combobox.view().loading, true);
    await new Promise((resolve) => setTimeout(resolve, 20));

    assert.equal(combobox.view().loading, false);
    assert.deepEqual(combobox.view().options.map((option) => option.label), ['Found pier']);
    assert.ok(changes >= 3);
    combobox.destroy();
});
