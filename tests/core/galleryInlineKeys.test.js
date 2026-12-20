import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrowTarget, keepsArrows, stepOf } from '../../src/core/gallery/inlineKeys.js';

function node(localName, role = null) {
    return { nodeType: 1, localName, isContentEditable: false, getAttribute: (name) => (name === 'role' ? role : null) };
}

const BODY = node('body');
const THUMB = node('button');
const SEEK = node('div', 'slider');
const SEARCH = node('input');
const TAB = node('button', 'tab');

function gallery(name, { holds = [], hovered = false } = {}) {
    return { name, contains: (target) => holds.includes(target), hovered: () => hovered };
}

function key(name, modifiers = {}) {
    return { key: name, defaultPrevented: false, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, ...modifiers };
}

test('the arrows step left and right, never with a modifier or after another handler took them', () => {
    assert.equal(stepOf(key('ArrowLeft')), -1);
    assert.equal(stepOf(key('ArrowRight')), 1);
    assert.equal(stepOf(key('ArrowUp')), 0);
    assert.equal(stepOf(key('ArrowRight', { shiftKey: true })), 0);
    assert.equal(stepOf(key('ArrowRight', { metaKey: true })), 0);
    assert.equal(stepOf(key('ArrowRight', { defaultPrevented: true })), 0);
});

test('the gallery holding the focus wins over the one under the pointer', () => {
    const harbour = gallery('harbour', { holds: [THUMB] });
    const quay = gallery('quay', { hovered: true });

    assert.equal(arrowTarget([quay, harbour], THUMB).name, 'harbour');
});

test('the gallery under the pointer steps only while nothing else has the focus', () => {
    const quay = gallery('quay', { hovered: true });

    assert.equal(arrowTarget([quay], BODY).name, 'quay');
    assert.equal(arrowTarget([quay], SEARCH), null);
    assert.equal(arrowTarget([quay], TAB), null);
    assert.equal(arrowTarget([gallery('quay')], BODY), null);
});

test('a control inside the gallery that uses the arrows itself keeps them', () => {
    const harbour = gallery('harbour', { holds: [SEEK, THUMB] });

    assert.equal(arrowTarget([harbour], SEEK), null);
    assert.equal(keepsArrows(SEEK), true);
    assert.equal(keepsArrows(THUMB), false);
    assert.equal(keepsArrows({ ...node('div'), isContentEditable: true }), true);
});
