import assert from 'node:assert/strict';
import { test } from 'node:test';
import { camel, emittedNames, formValues, kebab, listenerName, valueOfAttribute } from '../../src/elements/values.js';

test('a component name becomes a tag and an attribute an option', () => {
    assert.equal(kebab('DateTimeField'), 'date-time-field');
    assert.equal(kebab('perPage'), 'per-page');
    assert.equal(camel('search-placeholder'), 'searchPlaceholder');
});

test('an attribute is read by the type of its option', () => {
    assert.equal(valueOfAttribute('', { type: Boolean }), true);
    assert.equal(valueOfAttribute('false', { type: Boolean }), false);
    assert.equal(valueOfAttribute('', { type: [Boolean, String] }), true);
    assert.equal(valueOfAttribute('230', { type: [Boolean, String, Number] }), 230);
    assert.equal(valueOfAttribute('4', { type: Number }), 4);
    assert.equal(valueOfAttribute('trigger', { type: [Number, String] }), 'trigger');
    assert.equal(valueOfAttribute('12', { type: String }), '12');
    assert.equal(valueOfAttribute('12', String), '12');
    assert.equal(valueOfAttribute(null, { type: String }), undefined);
});

test('a list or an object is written as JSON, and what is no JSON stays text', () => {
    assert.deepEqual(valueOfAttribute('[{"key":"berths"}]', { type: Array }), [{ key: 'berths' }]);
    assert.deepEqual(valueOfAttribute('{"page":2}', { type: Object }), { page: 2 });
    assert.equal(valueOfAttribute('[berths', { type: Array }), '[berths');
    assert.equal(valueOfAttribute('[1]', { type: String }), '[1]');
});

test('a form gets one entry per chosen value and none for nothing', () => {
    assert.deepEqual(formValues('south'), ['south']);
    assert.deepEqual(formValues(['water', 'power']), ['water', 'power']);
    assert.deepEqual(formValues(7), ['7']);
    assert.deepEqual(formValues(true), ['1']);
    assert.deepEqual(formValues(false), []);
    assert.deepEqual(formValues(null), []);
    assert.deepEqual(formValues(''), []);
    assert.deepEqual(formValues({ from: '2026-12-01', to: null }), ['{"from":"2026-12-01","to":null}']);
});

test('what a component emits is known from either way of declaring it', () => {
    assert.deepEqual(emittedNames(['close', 'update:modelValue']), ['close', 'update:modelValue']);
    assert.deepEqual(emittedNames({ close: null }), ['close']);
    assert.deepEqual(emittedNames(undefined), []);
    assert.equal(listenerName('update:modelValue'), 'onUpdate:modelValue');
});
