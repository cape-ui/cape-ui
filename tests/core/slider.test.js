import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSlider, sliderValueAt, sliderView } from '../../src/core/forms/slider.js';

const TIDES = [{ value: 'low', label: 'Low water' }, { value: 'mid', label: 'Half tide' }, { value: 'high', label: 'High water' }];

function mount(overrides = {}) {
    const settings = { modelValue: 20, options: null, min: 0, max: 100, step: 10, disabled: false, ...overrides };
    const emitted = [];
    const slider = createSlider({
        read: () => settings,
        emit: (name, value) => {
            emitted.push([name, value]);

            if (name === 'update:modelValue') {
                settings.modelValue = value;
            }
        },
        elements: { track: () => ({ getBoundingClientRect: () => ({ left: 100, width: 200 }) }) },
    });

    return { slider, settings, emitted };
}

const key = (name) => ({ key: name, preventDefault() {} });

test('a numeric range reports its position', () => {
    const view = sliderView({ modelValue: 25, options: null, min: 0, max: 50 });

    assert.equal(view.positionPct, 50);
    assert.equal(view.marked, true);
    assert.deepEqual(view.ariaValue, { min: 0, max: 50, now: 25, text: '25' });
});

test('named stops report the index of the chosen one', () => {
    const view = sliderView({ modelValue: 'high', options: TIDES, min: 0, max: 100 });

    assert.equal(view.currentIndex, 2);
    assert.equal(view.positionPct, 100);
    assert.equal(view.ariaValue.text, 'High water');
});

test('a ratio lands on the nearest step', () => {
    assert.equal(sliderValueAt({ options: null, min: 0, max: 100, step: 10 }, 0.37), 40);
    assert.equal(sliderValueAt({ options: null, min: 0, max: 100, step: 10 }, 7), 100);
    assert.equal(sliderValueAt({ options: TIDES, modelValue: 'low' }, 0.6), 'mid');
});

test('a drag follows the pointer and commits once on release', () => {
    const { slider, emitted } = mount();

    slider.pointerMove({ clientX: 300 });
    slider.pointerDown({ clientX: 200, pointerId: 1 });
    slider.pointerMove({ clientX: 260 });
    slider.pointerUp({ pointerId: 1 });
    slider.pointerUp({ pointerId: 1 });

    assert.deepEqual(emitted, [['update:modelValue', 50], ['update:modelValue', 80], ['commit', 80]]);
});

test('the keyboard steps, jumps to the ends and commits every time', () => {
    const { slider, emitted } = mount({ options: TIDES, modelValue: 'low' });

    slider.keydown(key('ArrowRight'));
    slider.keydown(key('End'));
    slider.keydown(key('a'));
    slider.keydown(key('ArrowUp'));

    assert.deepEqual(emitted, [['update:modelValue', 'mid'], ['commit', 'mid'], ['update:modelValue', 'high'], ['commit', 'high'], ['commit', 'high']]);
});

test('a locked slider ignores pointer and keyboard', () => {
    const { slider, emitted } = mount({ disabled: true });

    slider.pointerDown({ clientX: 200, pointerId: 1 });
    slider.keydown(key('Home'));

    assert.deepEqual(emitted, []);
});

test('a step of a tenth lands on tenths, without the noise of binary fractions', () => {
    const { slider, emitted } = mount({ modelValue: 0.2, min: 0, max: 1, step: 0.1 });

    assert.equal(sliderValueAt({ options: null, min: 0, max: 1, step: 0.1 }, 0.3), 0.3);

    slider.keydown(key('ArrowRight'));

    assert.equal(emitted.at(-1)[1], 0.3);
});
