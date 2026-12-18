import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createColourPicker, nudgeDelta, pointerRatios } from '../../src/core/forms/colourPicker.js';

function mount(overrides = {}) {
    const settings = { modelValue: '#3bb6c8', alpha: false, formats: ['hex', 'rgb'], disabled: false, ...overrides };
    const emitted = [];
    const picker = createColourPicker({
        read: () => settings,
        emit: (name, value) => {
            emitted.push(value);
            settings.modelValue = value;
            picker.sync();
        },
    });

    return { picker, settings, emitted };
}

const key = (name, extra = {}) => ({ key: name, preventDefault() {}, ...extra });

test('arrow keys nudge by one, with shift by ten', () => {
    assert.deepEqual(nudgeDelta({ key: 'ArrowUp' }), [0, 1]);
    assert.deepEqual(nudgeDelta({ key: 'ArrowLeft', shiftKey: true }), [-10, 0]);
    assert.equal(nudgeDelta({ key: 'Enter' }), null);
});

test('a pointer outside the box stays on its edge', () => {
    assert.deepEqual(pointerRatios({ clientX: 150, clientY: 900 }, { left: 100, top: 0, width: 200, height: 100 }), [0.25, 1]);
});

test('starts from the model', () => {
    const { picker } = mount();

    assert.equal(picker.view().hex, '#3bb6c8');
    assert.equal(picker.view().text, '#3bb6c8');
    assert.equal(picker.view().activeFormat, 'hex');
});

test('typing a full colour publishes it, half a colour only stays in the field', () => {
    const { picker, emitted } = mount();

    picker.typed('#e05');
    picker.typed('#e052');
    picker.typed('#e0525');
    assert.equal(picker.view().text, '#e0525');

    picker.blur();
    assert.equal(picker.view().text, emitted.at(-1));
    assert.deepEqual(emitted, ['#ee0055', '#ee0055']);
});

test('a preset is taken over and marked', () => {
    const { picker, emitted } = mount();

    picker.pickPreset('#4fb35f');

    assert.deepEqual(emitted, ['#4fb35f']);
    assert.equal(picker.view().isPreset('#4FB35F'), true);
    assert.equal(picker.view().isPreset('#e05252'), false);
});

test('the keyboard moves hue and opacity', () => {
    const { picker, emitted } = mount({ modelValue: '#ff0000', alpha: true });

    picker.hueKey(key('ArrowRight', { shiftKey: true }));
    assert.equal(Math.round(picker.view().hsv.h), 10);

    picker.alphaKey(key('ArrowDown', { shiftKey: true }));
    assert.equal(picker.view().alpha, 0.9);
    assert.equal(emitted.at(-1).length, 9);
});

test('the shown value follows the chosen format', () => {
    const { picker } = mount({ modelValue: '#ff0000' });

    picker.setFormat('rgb');

    assert.equal(picker.view().display, 'rgb(255 0 0)');
});

test('the panel opens and closes', () => {
    const { picker } = mount();

    picker.toggle();
    assert.equal(picker.view().open, true);

    picker.close();
    assert.equal(picker.view().open, false);
});

test('copying again keeps the notice for its full time', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async () => {} } }, configurable: true, writable: true });

    const { picker } = mount();

    await picker.copy();
    t.mock.timers.tick(1000);
    await picker.copy();
    t.mock.timers.tick(1000);

    assert.equal(picker.view().copied, true);

    t.mock.timers.tick(200);

    assert.equal(picker.view().copied, false);
    picker.destroy();
});
