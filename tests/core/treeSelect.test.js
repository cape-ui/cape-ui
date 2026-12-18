import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countReach, filterTree, pathSegments, selectableIndexes, stepSelectable, treeIndent } from '../../src/core/selects/treeOptions.js';
import { createTreeSelect } from '../../src/core/selects/treeSelect.js';

const CHART = [
    { id: 1, name: 'North basin', path: 'North basin', depth: 0, selectable: false },
    { id: 2, name: 'Fishing quay', path: 'North basin » Fishing quay', depth: 1, selectable: true },
    { id: 3, name: 'Berth 4', path: 'North basin » Fishing quay » Berth 4', depth: 2, selectable: true },
    { id: 4, name: 'South basin', path: 'South basin', depth: 0, selectable: false },
    { id: 5, name: 'Slipway', path: 'South basin » Slipway', depth: 1, selectable: true },
    { id: 6, name: 'Berth 4', path: 'South basin » Berth 4', depth: 1, selectable: true },
];

const SETTINGS = { separator: '»', resultLimit: 200 };
const settled = () => new Promise((resolve) => setTimeout(resolve));

function mount(overrides = {}, request = async () => ({ data: CHART })) {
    const settings = { modelValue: null, options: CHART, optionsUrl: '', selectedPath: '', disabled: false, ...SETTINGS, ...overrides };
    const emitted = [];
    const tree = createTreeSelect({
        read: () => settings,
        emit: (name, value) => {
            emitted.push(value === undefined ? name : [name, value]);

            if (name === 'update:modelValue') {
                settings.modelValue = value;
            }
        },
        request,
        afterRender: (callback) => callback(),
    });

    return { tree, settings, emitted };
}

const key = (name) => ({ key: name, preventDefault() {} });
const ids = (list) => list.map((option) => option.id);

test('a search keeps the branches above every match', () => {
    assert.deepEqual(ids(filterTree(CHART, 'berth', SETTINGS)), [1, 2, 3, 4, 6]);
    assert.deepEqual(ids(filterTree(CHART, 'south berth', SETTINGS)), [4, 6]);
    assert.deepEqual(ids(filterTree(CHART, 'basin', { ...SETTINGS, resultLimit: 1 })), [1, 2]);
    assert.deepEqual(ids(filterTree(CHART, '  ', { ...SETTINGS, resultLimit: 2 })), [1, 2]);
});

test('the reach counts what a search could show, headings left out', () => {
    assert.equal(countReach(CHART, ''), 6);
    assert.equal(countReach(CHART, 'berth'), 2);
    assert.equal(countReach(CHART, 'lighthouse'), 0);
});

test('stepping lands on entries that can be picked and stops at the ends', () => {
    const reachable = selectableIndexes(CHART);

    assert.deepEqual(reachable, [1, 2, 4, 5]);
    assert.equal(stepSelectable(reachable, 0, 1), 1);
    assert.equal(stepSelectable(reachable, 3, 1), 4);
    assert.equal(stepSelectable(reachable, 3, -1), 2);
    assert.equal(stepSelectable(reachable, 0, -1), 5);
    assert.equal(stepSelectable(reachable, 5, 1), 5);
    assert.equal(stepSelectable(reachable, 1, -1), 1);
    assert.equal(stepSelectable([], 3, 1), 3);
});

test('a path splits into its levels and an entry is indented by its depth', () => {
    assert.deepEqual(pathSegments('North basin » Fishing quay »  ', '»'), ['North basin', 'Fishing quay']);
    assert.deepEqual(pathSegments('', '»'), []);
    assert.deepEqual(treeIndent({ depth: 2 }), { paddingLeft: '2.45rem' });
});

test('opens, steps past a heading, picks and closes', async () => {
    const { tree, emitted } = mount();

    await tree.show();
    assert.equal(tree.view().state, 'open');
    assert.equal(tree.view().highlighted, 1);

    tree.keydown(key('ArrowDown'));
    tree.keydown(key('ArrowDown'));
    assert.equal(tree.view().highlighted, 4);

    tree.keydown(key('Enter'));
    assert.deepEqual(emitted, ['open', ['update:modelValue', 5], 'close']);
    assert.equal(tree.view().path, 'South basin » Slipway');
    assert.deepEqual(tree.view().segments, ['South basin', 'Slipway']);
    assert.equal(tree.view().picked.id, 5);
    assert.equal(tree.view().state, 'closed');
});

test('typing highlights the first entry that can be picked', async () => {
    const { tree } = mount();

    await tree.show();
    tree.setQuery('slip');

    assert.deepEqual(ids(tree.view().options), [4, 5]);
    assert.equal(tree.view().highlighted, 1);
    assert.equal(tree.view().selectableCount, 1);

    tree.setQuery('lighthouse');
    assert.equal(tree.view().highlighted, 0);
    assert.deepEqual(tree.view().options, []);
});

test('a heading is never picked and a locked picker does not open', async () => {
    const { tree, emitted } = mount();

    tree.pick(CHART[0]);
    assert.deepEqual(emitted, []);

    const locked = mount({ disabled: true });

    await locked.tree.show();
    assert.equal(locked.tree.view().open, false);
    assert.deepEqual(locked.emitted, []);
});

test('a list longer than the limit says how much it cut', () => {
    const { tree } = mount({ resultLimit: 4 });

    assert.deepEqual(tree.view().cut, { shown: 4, total: 6 });
    assert.equal(tree.view().options.length, 4);
    assert.equal(mount().tree.view().cut, null);
});

test('a new list that leaves the highlight on a heading moves it to the first entry', async () => {
    const { tree, settings } = mount();

    await tree.show();
    tree.highlight(1);
    assert.equal(tree.view().highlighted, 1);

    settings.options = [CHART[3], CHART[0], CHART[4]];
    assert.equal(tree.view().highlighted, 2);
});

test('the value is known from outside before the list has loaded', () => {
    const { tree } = mount({ options: null, modelValue: 6, selectedPath: 'South basin » Berth 4' });

    assert.equal(tree.view().hasValue, true);
    assert.equal(tree.view().picked, null);
    assert.deepEqual(tree.view().segments, ['South basin', 'Berth 4']);
});

test('pickers with one address share one request, and clearing empties the choice', async () => {
    let requests = 0;
    const request = async () => {
        requests++;

        return { data: CHART };
    };
    const first = mount({ options: null, optionsUrl: '/harbour/shared-chart' }, request);
    const second = mount({ options: null, optionsUrl: '/harbour/shared-chart' }, request);

    first.tree.show();
    assert.equal(first.tree.view().loading, true);
    await second.tree.show();
    await new Promise((resolve) => setTimeout(resolve, 5));

    assert.equal(requests, 1);
    assert.equal(first.tree.view().loading, false);
    assert.equal(first.tree.view().options.length, 6);
    assert.equal(second.tree.view().options.length, 6);

    const third = mount({ options: null, optionsUrl: '/harbour/shared-chart', modelValue: 3 }, request);

    assert.equal(third.tree.view().path, 'North basin » Fishing quay » Berth 4');
    third.tree.clear();
    assert.deepEqual(third.emitted, [['update:modelValue', null]]);
    assert.equal(requests, 1);
});

test('a failed request shows as failed and the next try asks again', async () => {
    let requests = 0;
    const request = async () => {
        requests++;

        if (requests === 1) {
            throw new Error('harbour office closed');
        }

        return { data: CHART };
    };
    const { tree } = mount({ options: null, optionsUrl: '/harbour/stormy-chart' }, request);

    await tree.loadOptions();
    assert.equal(tree.view().failed, true);
    assert.equal(tree.view().loading, false);

    await tree.loadOptions();
    assert.equal(tree.view().failed, false);
    assert.equal(tree.view().options.length, 6);
    assert.equal(requests, 2);
});

test('a value the loaded list does not know asks for the list once more, and only once', async () => {
    let requests = 0;
    const request = async () => {
        requests++;

        return { data: requests === 1 ? CHART.slice(0, 3) : CHART };
    };
    const { tree, settings } = mount({ options: null, optionsUrl: '/harbour/growing-chart' }, request);

    await tree.loadOptions();
    settings.modelValue = 6;
    tree.sync();
    await settled();

    assert.equal(requests, 2);
    assert.equal(tree.view().picked.id, 6);

    settings.modelValue = 99;
    tree.sync();
    await settled();
    assert.equal(requests, 2);
});

test('opening again starts on the first entry that can be picked, not on a heading', async () => {
    const { tree } = mount();

    await tree.show();
    tree.keydown(key('ArrowDown'));
    tree.close();
    await tree.show();

    assert.equal(tree.view().highlighted, 1);
    assert.equal(tree.view().options[tree.view().highlighted].selectable, true);
});

test('an answer that arrives after the address changed is kept under the address it was asked from', async () => {
    let answer;
    const { tree, settings } = mount({ options: null, optionsUrl: '/charts/north.json' }, () => new Promise((resolve) => (answer = resolve)));

    tree.loadOptions();
    settings.optionsUrl = '/charts/south.json';
    answer({ data: CHART });
    await settled();

    assert.deepEqual(tree.view().options, []);

    settings.optionsUrl = '/charts/north.json';
    await tree.loadOptions();

    assert.equal(tree.view().options.length, CHART.length);
});

test('opening what is open and closing what is closed is reported once each', async () => {
    const { tree, emitted } = mount();

    await tree.show();
    tree.setQuery('berth');
    await tree.show();
    assert.equal(tree.view().query, 'berth');

    tree.close();
    tree.close();

    assert.deepEqual(emitted, ['open', 'close']);
});

test('a second click on the field closes the list', async () => {
    const { tree, emitted } = mount();

    await tree.toggle();
    assert.equal(tree.view().open, true);

    tree.toggle();
    assert.equal(tree.view().open, false);
    assert.deepEqual(emitted, ['open', 'close']);
});
