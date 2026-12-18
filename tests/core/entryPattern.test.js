import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterValueOf, firstFilterValue, setFilterValue } from '../../src/elements/table/filterFields.js';
import { filledAttribute, filledText, isSafeAddress, rowFrom } from '../../src/elements/pattern/pattern.js';

const ROW = { id: 7, boat: 'Heron', skipper: { name: 'Lea Holm' }, paid: true, late: false, note: null, size: 0, tags: ['a'] };

test('placeholders read the fields of a row, nested ones included', () => {
    assert.equal(filledText('{boat} · {skipper.name} #{id}', ROW), 'Heron · Lea Holm #7');
    assert.equal(filledText('{note}{unknown}{skipper.unknown.deeper}', ROW), '');
    assert.equal(filledText('{size}', ROW), '0');
    assert.equal(filledText('{ "a": 1 } { boat } {}', ROW), '{ "a": 1 } { boat } {}');
});

test('an attribute that is one placeholder follows a yes or no', () => {
    assert.equal(filledAttribute('{paid}', ROW), '');
    assert.equal(filledAttribute('{late}', ROW), null);
    assert.equal(filledAttribute('{note}', ROW), null);
    assert.equal(filledAttribute('{size}', ROW), '0');
    assert.equal(filledAttribute('{tags}', ROW), '["a"]');
    assert.equal(filledAttribute('is-{late}', ROW), 'is-false');
});

test('only addresses that cannot run a script are let through', () => {
    ['/boats/7', 'https://example.test', 'mailto:a@example.test', '#top'].forEach((address) => assert.ok(isSafeAddress('href', address), address));
    ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'vbscript:x', 'data:image/svg+xml,x'].forEach((address) => assert.ok(!isSafeAddress('href', address), address));
    assert.ok(isSafeAddress('src', 'data:image/png;base64,AA=='));
    assert.ok(!isSafeAddress('src', 'data:text/html,x'));
});

test('a field tells what it filters by, whatever kind of value it holds', () => {
    assert.equal(filterValueOf({ value: 'open' }), 'open');
    assert.equal(filterValueOf({ value: 0, emptyValue: 0 }), '');
    assert.equal(filterValueOf({ value: null }), '');
    assert.equal(filterValueOf({ value: ['a', 'b'] }), 'a,b');
    assert.equal(filterValueOf({ value: true }), '1');
    assert.equal(filterValueOf({ value: false }), '');
    assert.equal(filterValueOf({ type: 'checkbox', checked: true, getAttribute: () => null }), '1');
});

test('a filter goes back into its field in the kind of value it holds', () => {
    const put = (field, text) => {
        setFilterValue(field, text);

        return field.checked ?? field.value;
    };

    assert.deepEqual(put({ value: ['a'] }, 'b,c'), ['b', 'c']);
    assert.deepEqual(put({ value: ['a'] }, ''), []);
    assert.equal(put({ value: 'open', emptyValue: 0 }, ''), 0);
    assert.equal(put({ value: 0, emptyValue: 0 }, 'paid'), 'paid');
    assert.equal(put({ value: false }, '1'), true);
    assert.equal(put({ value: 3 }, '8'), 8);
    assert.equal(put({ type: 'checkbox', checked: true, getAttribute: () => null }, ''), false);
});

test('what a field held first stays its unfiltered value', () => {
    const field = { value: 'open' };

    assert.equal(firstFilterValue(field), 'open');
    field.value = 'paid';
    assert.equal(firstFilterValue(field), 'open');
});

test('a pattern reads the entry a slot hands out, and what stands beside it', () => {
    const toggle = () => {};

    assert.deepEqual(rowFrom({ keyValue: 'odd', label: 'Odd Bakken', option: { value: 'odd', label: 'Odd', boat: 'Petrel' }, toggle }), {
        keyValue: 'odd',
        value: 'odd',
        label: 'Odd Bakken',
        boat: 'Petrel',
        option: { value: 'odd', label: 'Odd', boat: 'Petrel' },
    });
    assert.equal(filledText('{key}: {count}, {active}', rowFrom({ item: { key: 'berths', count: 3 }, active: true })), 'berths: 3, true');
    assert.equal(filledText('{value}', rowFrom({ keyValue: 7, label: 'Seven', option: undefined })), '7');
});

test('where a slot hands out nothing but functions there is no entry', () => {
    assert.equal(rowFrom({ close: () => {} }), null);
    assert.equal(rowFrom({}), null);
    assert.equal(rowFrom(), null);
});
