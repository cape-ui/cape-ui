import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTabs, tabState, tabStop, tabTarget } from '../../src/core/display/tabs.js';

const QUAYS = [{ key: 'north', label: 'North quay' }, { key: 'dry', label: 'Dry dock', disabled: true }, { key: 'south', label: 'South quay' }];

test('the arrow keys wrap around the strip', () => {
    assert.equal(tabTarget('ArrowRight', 2, 2), 0);
    assert.equal(tabTarget('ArrowLeft', 0, 2), 2);
    assert.equal(tabTarget('End', 0, 2), 2);
    assert.equal(tabTarget('Enter', 0, 2), undefined);
});

test('the keyboard stops on the active tab or on the first one within reach', () => {
    assert.equal(tabStop(QUAYS, 'south'), 'south');
    assert.equal(tabStop(QUAYS, 'dry'), 'north');
});

test('a tab is active, disabled or inactive', () => {
    assert.equal(tabState(QUAYS[0], 'north'), 'active');
    assert.equal(tabState(QUAYS[1], 'north'), 'disabled');
    assert.equal(tabState(QUAYS[2], 'north'), 'inactive');
});

test('a key moves the focus past a disabled tab and selects where it lands', () => {
    const settings = { items: QUAYS, modelValue: 'north' };
    const emitted = [];
    const tabs = createTabs({ read: () => settings, emit: (name, value) => emitted.push([name, value]) });
    const focused = [];
    const buttons = ['north', 'south'].map((key) => ({ closest: () => buttons.find((button) => button.key === key), focus: () => focused.push(key), key }));
    const event = (key, extra = {}) => ({ key, currentTarget: { querySelectorAll: () => buttons }, target: buttons[0], preventDefault() {}, ...extra });

    tabs.keydown(event('ArrowRight'));
    tabs.keydown(event('ArrowRight', { ctrlKey: true }));

    assert.deepEqual(focused, ['south']);
    assert.deepEqual(emitted, [['update:modelValue', 'south']]);
});

test('the mark under the pointer is remembered', () => {
    const tabs = createTabs({ read: () => ({ items: QUAYS, modelValue: 'north' }), emit() {} });

    tabs.enterMark('south');
    assert.equal(tabs.view().markUnderPointer, 'south');

    tabs.leaveMark();
    assert.equal(tabs.view().markUnderPointer, null);
});
