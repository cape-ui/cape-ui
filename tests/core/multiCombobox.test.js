import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMultiCombobox, pickedInOrder } from '../../src/core/selects/multiCombobox.js';
import { nextPickable, optionIndent } from '../../src/core/selects/optionList.js';

const HARBOURS = [
    { value: 'north', label: 'North quay', disabled: true },
    { value: 'n1', label: 'Berth 1', depth: 1 },
    { value: 'n2', label: 'Berth 2', depth: 1 },
    { value: 'south', label: 'South quay', disabled: true },
    { value: 's7', label: 'Slipway 7', depth: 1 },
];

function mount(overrides = {}) {
    const settings = { modelValue: [], options: HARBOURS, previewLimit: 3, previewChars: 14, fetchOptions: null, fetchDelay: 0, searchValues: false, maxOptions: 60, keepAncestors: false, variant: 'field', menuWidth: 'trigger', menuMinWidth: null, ...overrides };
    const emitted = [];
    const combobox = createMultiCombobox({
        read: () => settings,
        emit: (name, values) => {
            emitted.push(values === undefined ? name : [name, values]);

            if (name === 'update:modelValue') {
                settings.modelValue = values;
            }
        },
        afterRender: (callback) => callback(),
    });

    return { combobox, settings, emitted };
}

const key = (name) => ({ key: name, preventDefault() {} });

test('opening and closing are announced once each', () => {
    const { combobox, emitted } = mount();

    combobox.show();
    combobox.show();
    assert.equal(combobox.view().state, 'open');

    combobox.keydown(key('Escape'));
    combobox.close();
    assert.deepEqual(emitted, ['open', 'close']);
    assert.equal(combobox.view().state, 'empty');
});

test('the keyboard steps past headings and ticks without closing', () => {
    const { combobox, emitted } = mount();

    combobox.toggleOpen();
    combobox.keydown(key('ArrowDown'));
    combobox.keydown(key('ArrowDown'));
    combobox.keydown(key('ArrowDown'));
    assert.equal(combobox.view().highlighted, 4);

    combobox.keydown(key('Enter'));
    combobox.keydown(key('ArrowUp'));
    combobox.keydown(key('Enter'));

    assert.deepEqual(emitted, ['open', ['update:modelValue', ['s7']], ['update:modelValue', ['s7', 'n2']]]);
    assert.equal(combobox.view().open, true);
    assert.deepEqual(combobox.view().values, ['n2', 's7']);
    assert.equal(combobox.view().preview, 'Berth 2, Slipway 7');
    assert.equal(combobox.optionState(HARBOURS[2], 0), 'checked');
    assert.equal(combobox.optionState(HARBOURS[1], 2), 'highlighted');
});

test('Enter on a heading and a click on one pick nothing', () => {
    const { combobox, emitted } = mount();

    combobox.show();
    combobox.keydown(key('Enter'));
    combobox.toggleOption(HARBOURS[3]);

    assert.deepEqual(emitted, ['open']);
});

test('ticking again lets go, clearing lets go of everything', () => {
    const { combobox, emitted } = mount({ modelValue: ['n1', 's7'] });

    combobox.toggleOption(HARBOURS[1]);
    assert.deepEqual(emitted.at(-1), ['update:modelValue', ['s7']]);

    combobox.clear();
    assert.deepEqual(emitted.at(-1), ['update:modelValue', []]);
    assert.equal(combobox.view().count, 0);
    assert.equal(combobox.view().preview, '');
});

test('typing narrows the list and resets the highlight', () => {
    const { combobox } = mount();

    combobox.show();
    combobox.highlight(2);
    combobox.setQuery('slip');

    assert.deepEqual(combobox.view().options.map((option) => option.value), ['s7']);
    assert.equal(combobox.view().highlighted, 0);
});

test('a pick the list no longer offers keeps the label it was ticked with', async () => {
    const { combobox } = mount({ options: [], fetchOptions: async () => [{ value: 'x9', label: 'Outer mole' }] });

    combobox.show();
    combobox.setQuery('mole');
    assert.equal(combobox.view().loading, true);
    await new Promise((resolve) => setTimeout(resolve, 20));

    combobox.toggleOption(combobox.view().options[0]);
    combobox.close();
    combobox.show();

    assert.deepEqual(combobox.view().options, []);
    assert.deepEqual(combobox.view().labels, ['Outer mole']);
    combobox.destroy();
});

test('picks read in the order offered, unknown ones last', () => {
    assert.deepEqual(pickedInOrder(HARBOURS, ['zz', 's7', 'n1']), ['n1', 's7', 'zz']);
    assert.equal(mount({ modelValue: ['zz'] }).combobox.view().preview, 'zz');
});

test('stepping stays put at either end and entries are indented by depth', () => {
    assert.equal(nextPickable(HARBOURS, 4, 1), 4);
    assert.equal(nextPickable(HARBOURS, 1, -1), 1);
    assert.equal(nextPickable(HARBOURS, 2, 1), 4);
    assert.deepEqual(optionIndent(HARBOURS[1]), { paddingLeft: '1.75rem' });
    assert.equal(optionIndent(HARBOURS[0]), null);
});

test('stepping with the arrow keys brings the highlighted row into view', () => {
    const settings = { modelValue: [], options: HARBOURS, previewLimit: 3, previewChars: 14, fetchOptions: null, fetchDelay: 0, searchValues: false, maxOptions: 60, keepAncestors: false, variant: 'field', menuWidth: 'trigger', menuMinWidth: null };
    const shown = [];
    const list = { querySelector: (selector) => ({ scrollIntoView: () => shown.push(selector) }) };
    const combobox = createMultiCombobox({ read: () => settings, emit() {}, elements: { list: () => list }, afterRender: (callback) => callback() });

    combobox.toggleOpen();
    combobox.keydown(key('ArrowDown'));

    assert.deepEqual(shown, [`[data-index="${combobox.view().highlighted}"]`]);
    combobox.destroy();
});
