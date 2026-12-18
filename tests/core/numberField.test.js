import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNumberField, numberLimits, parseNumberInput, steppedNumber } from '../../src/core/forms/numberField.js';

function mount(overrides = {}) {
    const settings = { modelValue: 4, min: null, max: null, step: null, disabled: false, readonly: false, ...overrides };
    const emitted = [];
    const field = createNumberField({ read: () => settings, emit: (name, value) => emitted.push([name, value]) });

    return { field, settings, emitted };
}

test('an emptied field gives null, digits a number, and what is no number counts as empty', () => {
    assert.equal(parseNumberInput(''), null);
    assert.equal(parseNumberInput('12.5'), 12.5);
    assert.equal(parseNumberInput('1e'), null);
    assert.equal(parseNumberInput('-'), null);
});

test('a step stays between the limits', () => {
    assert.equal(steppedNumber({ modelValue: 9, min: 0, max: 10, step: 2 }, 1), 10);
    assert.equal(steppedNumber({ modelValue: 1, min: 0, max: 10, step: 2 }, -1), 0);
    assert.equal(steppedNumber({ modelValue: 'berth', min: null, max: null, step: 'x' }, 1), 1);
});

test('the limits tell when the stepper has to stop', () => {
    assert.deepEqual(numberLimits({ modelValue: 3, min: '3', max: '' }), { lower: 3, upper: null, atLower: true, atUpper: false });
});

test('the stepper emits the next number and rests while locked', () => {
    const { field, settings, emitted } = mount({ max: 5 });

    field.bump(1);
    settings.modelValue = 5;
    assert.equal(field.view().atUpper, true);

    settings.readonly = true;
    field.bump(-1);

    assert.deepEqual(emitted, [['update:modelValue', 5]]);
});

test('typing emits the parsed value', () => {
    const { field, emitted } = mount();

    field.input({ target: { value: '' } });
    field.input({ target: { value: '17' } });

    assert.deepEqual(emitted, [['update:modelValue', null], ['update:modelValue', 17]]);
});
