import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSelection, selectionCount } from '../../src/core/datagrid/selection.js';

const BERTHS = [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }];

function mount(overrides = {}) {
    const settings = { rows: BERTHS, matchedTotal: 40, ...overrides };
    const selection = createSelection({ read: () => settings });

    return { selection, settings };
}

test('ticking rows collects their ids in the page scope', () => {
    const { selection } = mount();

    selection.toggle('a1');
    selection.set('a3', true);

    assert.deepEqual(selection.view().ids, ['a1', 'a3']);
    assert.equal(selection.view().count, 2);
    assert.equal(selection.view().any, true);
    assert.equal(selection.view().someOnPage, true);
    assert.equal(selection.view().allOnPage, false);
    assert.equal(selection.has('a1'), true);

    selection.remove('a1');
    assert.deepEqual(selection.view().ids, ['a3']);
});

test('the header box takes the whole page and lets it go again', () => {
    const { selection } = mount();

    selection.toggle('a2');
    selection.togglePage();
    assert.equal(selection.view().allOnPage, true);
    assert.equal(selection.view().someOnPage, false);

    selection.togglePage();
    assert.equal(selection.view().count, 0);
});

test('the matching scope counts every match and holds what was ticked off', () => {
    const { selection } = mount();

    assert.equal(selection.view().canSelectMatching, true);

    selection.selectMatching();
    assert.equal(selection.view().isMatchingScope, true);
    assert.equal(selection.view().count, 40);
    assert.deepEqual(selection.view().ids, []);

    selection.toggle('a2');
    assert.deepEqual(selection.view().excludedIds, ['a2']);
    assert.equal(selection.view().count, 39);
    assert.equal(selection.has('a2'), false);
    assert.equal(selection.view().someOnPage, true);

    selection.togglePage();
    assert.deepEqual(selection.view().excludedIds, []);
    assert.equal(selection.view().scope, 'matching');

    selection.togglePage();
    assert.equal(selection.view().scope, 'page');
    assert.equal(selection.view().count, 0);
});

test('going back to the page scope keeps the rows on screen', () => {
    const { selection } = mount();

    selection.selectMatching();
    selection.selectPage();

    assert.equal(selection.view().scope, 'page');
    assert.deepEqual(selection.view().ids, ['a1', 'a2', 'a3']);
});

test('a page that holds every match offers no wider scope', () => {
    const { selection } = mount({ matchedTotal: 3 });

    assert.equal(selection.view().canSelectMatching, false);
    assert.equal(mount({ matchedTotal: null }).selection.view().matched, 0);
});

test('rows are identified by the named field', () => {
    const { selection } = mount({ rows: [{ mooring: 'm7' }, { mooring: 'm8' }], key: 'mooring' });

    selection.togglePage();
    assert.deepEqual(selection.view().ids, ['m7', 'm8']);
});

test('the count never drops below zero', () => {
    assert.equal(selectionCount({ matching: true, matched: 1, excluded: new Set(['a1', 'a2']), chosen: new Set() }), 0);
});

test('another filter keeps ticked rows and lets go of everything the old one found', () => {
    const { selection } = mount();

    selection.toggle('a1');
    selection.filterChanged();
    assert.deepEqual(selection.view().ids, ['a1']);

    selection.selectMatching();
    selection.filterChanged();
    assert.equal(selection.view().isMatchingScope, false);
    assert.equal(selection.view().count, 0);
});

test('the wider scope is not offered while rows from another filter are ticked', () => {
    const { selection } = mount();

    selection.filterChanged();
    assert.equal(selection.view().canSelectMatching, true);

    selection.toggle('a1');
    selection.filterChanged();
    assert.equal(selection.view().canSelectMatching, false);

    selection.toggle('a1');
    assert.equal(selection.view().canSelectMatching, true);
});
