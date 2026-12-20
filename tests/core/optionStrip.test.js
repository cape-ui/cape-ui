import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    canPick,
    createOptionStrip,
    hasCount,
    isStrideKey,
    isTaken,
    reachableOptions,
    showsIconOnly,
    strideTarget,
    tabStopValue,
    valueAfterPick,
} from '../../src/core/selects/optionStrip.js';

const TIDES = [
    { value: 'ebb', label: 'Ebb' },
    { value: 'slack', label: 'Slack water', disabled: true },
    { value: 'flood', label: 'Flood' },
    { value: 'spring', label: 'Spring tide' },
];

function mount(overrides = {}) {
    const settings = { options: TIDES, modelValue: null, multiple: false, clearable: false, disabled: false, variant: 'segmented', ...overrides };
    const emitted = [];
    const strip = createOptionStrip({
        read: () => settings,
        emit: (name, value) => {
            emitted.push([name, value]);
            settings.modelValue = value;
        },
    });

    return { strip, settings, emitted };
}

test('one answer replaces the other', () => {
    const { strip, emitted } = mount({ modelValue: 'ebb' });

    strip.pick('flood');

    assert.deepEqual(emitted, [['update:modelValue', 'flood']]);
    assert.equal(strip.isTaken('flood'), true);
    assert.equal(strip.isTaken('ebb'), false);
});

test('picking the taken answer lets go of it only when clearable', () => {
    assert.equal(valueAfterPick({ options: TIDES, modelValue: 'ebb', multiple: false, clearable: false }, 'ebb'), 'ebb');
    assert.equal(valueAfterPick({ options: TIDES, modelValue: 'ebb', multiple: false, clearable: true }, 'ebb'), null);
});

test('several switches are added and removed one by one', () => {
    const { strip, emitted } = mount({ multiple: true, modelValue: ['ebb'] });

    strip.pick('flood');
    strip.pick('ebb');

    assert.deepEqual(emitted.map(([, value]) => value), [['ebb', 'flood'], ['flood']]);
});

test('a closed option and a locked strip pick nothing', () => {
    const { strip, emitted } = mount();

    strip.pick('slack');
    assert.deepEqual(emitted, []);
    assert.equal(strip.closed(TIDES[1]), true);
    assert.equal(canPick({ options: TIDES, disabled: true }, 'ebb'), false);
});

test('the tab stop is the taken answer, or the first one that can be reached', () => {
    assert.equal(tabStopValue({ options: TIDES, modelValue: 'flood', multiple: false, disabled: false }), 'flood');
    assert.equal(tabStopValue({ options: TIDES, modelValue: 'slack', multiple: false, disabled: false }), 'ebb');

    const { strip } = mount({ modelValue: 'flood' });

    assert.equal(strip.tabStop(TIDES[2]), 0);
    assert.equal(strip.tabStop(TIDES[0]), -1);
    assert.equal(mount({ multiple: true, modelValue: [] }).strip.tabStop(TIDES[0]), 0);
});

test('the arrow keys walk the reachable answers and wrap around', () => {
    assert.deepEqual(reachableOptions({ options: TIDES, disabled: false }).map((option) => option.value), ['ebb', 'flood', 'spring']);
    assert.equal(strideTarget('ArrowRight', 2, 2), 0);
    assert.equal(strideTarget('ArrowDown', 0, 2), 1);
    assert.equal(strideTarget('ArrowLeft', 0, 2), 2);
    assert.equal(strideTarget('ArrowUp', 2, 2), 1);
    assert.equal(strideTarget('Home', 2, 2), 0);
    assert.equal(strideTarget('End', 0, 2), 2);
    assert.equal(isStrideKey({ key: 'ArrowRight' }), true);
    assert.equal(isStrideKey({ key: 'ArrowRight', metaKey: true }), false);
    assert.equal(isStrideKey({ key: 'Enter' }), false);
});

test('the surface slides only in one frame with one answer', () => {
    assert.equal(mount().strip.view().slides, true);
    assert.equal(mount({ variant: 'pills' }).strip.view().slides, false);
    assert.equal(mount({ multiple: true, modelValue: [] }).strip.view().slides, false);
    assert.equal(isTaken({ multiple: true, modelValue: null }, 'ebb'), false);
});

test('a count of nought is shown, a missing one is not', () => {
    assert.equal(hasCount({ count: 0 }), true);
    assert.equal(hasCount({ count: null }), false);
    assert.equal(hasCount({}), false);
});

test('a collapsed strip shows only the icon of options that have one', () => {
    assert.equal(showsIconOnly({ icon: 'cape:solid:clock' }, true), true);
    assert.equal(showsIconOnly({ icon: 'cape:solid:clock' }, false), false);
    assert.equal(showsIconOnly({ label: 'Ebb' }, true), false);
    assert.equal(showsIconOnly({ hideLabel: true }, false), true);
    assert.equal(mount().strip.view().collapsed, false);
});
