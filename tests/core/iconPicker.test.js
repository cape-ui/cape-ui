import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createIconPicker, filterIcons, setOwning } from '../../src/core/icons/iconPicker.js';

const anchor = { value: 'sea-anchor', label: 'sea-anchor', component: 'AnchorGlyph' };
const buoy = { value: 'sea-buoy', label: 'sea-buoy', component: 'BuoyGlyph' };
const crane = { value: 'dock-crane', label: 'dock-crane', component: 'CraneGlyph' };

function sets() {
    const loads = { sea: 0, dock: 0 };

    return {
        loads,
        list: [
            { value: 'sea', label: 'Sea', owns: (name) => name.startsWith('sea-'), load: async () => { loads.sea += 1; return [anchor, buoy]; } },
            { value: 'dock', label: 'Dock', owns: (name) => name.startsWith('dock-'), load: async () => { loads.dock += 1; return [crane]; } },
        ],
    };
}

function mount(overrides = {}) {
    const offered = sets();
    const settings = { modelValue: '', sets: offered.list, disabled: false, ...overrides };
    const emitted = [];
    const picker = createIconPicker({ read: () => settings, emit: (name, value) => emitted.push([name, value]), afterRender: (callback) => callback() });

    return { picker, settings, emitted, loads: offered.loads };
}

const settled = () => new Promise((resolve) => setTimeout(resolve));

test('words typed with spaces match names written with dashes', () => {
    assert.deepEqual(filterIcons([anchor, buoy, crane], ' Sea  B '), [buoy]);
    assert.deepEqual(filterIcons([anchor, buoy], ''), [anchor, buoy]);
    assert.equal(filterIcons([{ value: 'x', label: 'x mark' }], 'x mark').length, 1);
});

test('a name belongs to the set that owns it, else to the first', () => {
    const { list } = sets();

    assert.equal(setOwning(list, 'dock-crane').value, 'dock');
    assert.equal(setOwning(list, 'unknown').value, 'sea');
});

test('opens on the set of the chosen icon and loads it', async () => {
    const { picker, loads } = mount({ modelValue: 'dock-crane' });

    picker.openPicker();
    assert.equal(picker.view().loading, true);
    assert.equal(picker.view().activeSet, 'dock');

    await settled();

    assert.equal(picker.view().loading, false);
    assert.deepEqual(picker.view().visible, [crane]);
    assert.equal(picker.view().selected.component, 'CraneGlyph');
    assert.deepEqual(loads, { sea: 0, dock: 1 });
});

test('switching the set while open loads the other one', async () => {
    const { picker } = mount();

    picker.openPicker();
    picker.setActiveSet('dock');
    await settled();

    assert.deepEqual(picker.view().visible, [crane]);
});

test('a closed picker loads nothing when its set changes', async () => {
    const { picker, loads } = mount();

    picker.setActiveSet('dock');
    await settled();

    assert.deepEqual(loads, { sea: 0, dock: 0 });
});

test('picking emits the name and closes; a locked picker stays shut', () => {
    const { picker, settings, emitted } = mount();

    picker.openPicker();
    picker.pick('sea-buoy');
    assert.equal(picker.view().open, false);

    settings.disabled = true;
    picker.openPicker();

    assert.equal(picker.view().open, false);
    assert.deepEqual(emitted, [['update:modelValue', 'sea-buoy']]);
});

test('the glyph of a chosen icon is learnt without opening', async () => {
    const { picker } = mount({ modelValue: 'sea-anchor' });

    await picker.mount();

    assert.equal(picker.view().selected.component, 'AnchorGlyph');
});

test('a set of names needs no loading, knows what it owns and labels it', async () => {
    const named = [{ value: 'sea', label: 'Sea', icons: ['sea:anchor'] }, { value: 'signs', label: 'Signs', icons: ['cape:solid:x-mark', { value: 'cape:solid:star', label: 'Favourite' }] }];
    const { picker } = mount({ modelValue: 'cape:solid:star', sets: named });

    assert.deepEqual(picker.view().selected, { value: 'cape:solid:star', label: 'Favourite' });

    picker.openPicker();

    assert.equal(picker.view().loading, false);
    assert.equal(picker.view().activeSet, 'signs');
    assert.deepEqual(picker.view().visible, [{ value: 'cape:solid:x-mark', label: 'x mark' }, { value: 'cape:solid:star', label: 'Favourite' }]);
});

test('a set may load names as well, and an unknown value stays without a glyph', async () => {
    const { picker, settings } = mount({ modelValue: 'cape:solid:star', sets: [{ value: 'signs', label: 'Signs', load: async () => ['cape:solid:star'] }] });

    await picker.mount();
    assert.deepEqual(picker.view().selected, { value: 'cape:solid:star', label: 'star' });

    Object.assign(settings, { modelValue: 'gone', sets: [{ value: 'signs', label: 'Signs', icons: ['cape:solid:star'] }] });
    await picker.mount();
    assert.equal(picker.view().selected, null);
});

test('the field shows the label of the chosen icon, and its name only where no set knows it', async () => {
    const { picker, settings } = mount({ modelValue: 'sea-anchor', sets: [{ value: 'sea', label: 'Sea', owns: () => true, load: async () => [{ value: 'sea-anchor', label: 'Anchor' }] }] });

    assert.equal(picker.view().selectedLabel, '');
    await picker.mount();
    assert.equal(picker.view().selectedLabel, 'Anchor');

    settings.modelValue = 'sea-gone';
    await picker.mount();
    assert.equal(picker.view().selectedLabel, 'sea-gone');

    Object.assign(settings, { modelValue: 'cape:solid:x-mark', sets: [{ value: 'signs', label: 'Signs', icons: ['cape:solid:x-mark'] }] });
    assert.equal(picker.view().selectedLabel, 'x mark');
});

test('a set that fails to load leaves the stored name in the field', async () => {
    const { picker } = mount({ modelValue: 'sea-anchor', sets: [{ value: 'sea', label: 'Sea', load: async () => { throw new Error('offline'); } }] });

    await assert.rejects(picker.mount());
    assert.equal(picker.view().selectedLabel, 'sea-anchor');
});
