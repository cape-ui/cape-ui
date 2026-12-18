import assert from 'node:assert/strict';
import { test } from 'node:test';
import { limitRows } from '../../src/core/forms/autoGrow.js';
import { createChatPrompt, sendsOnEnter } from '../../src/core/forms/chatPrompt.js';

function mount(overrides = {}) {
    const settings = { modelValue: 'Is berth 4 free at high water?', maxRows: 10, submitOnEnter: true, autofocus: false, ...overrides };
    const emitted = [];
    const prompt = createChatPrompt({ read: () => settings, emit: (...args) => emitted.push(args) });

    return { prompt, settings, emitted };
}

const enter = (extra = {}) => ({ key: 'Enter', prevented: false, preventDefault() { this.prevented = true; }, ...extra });

test('rows stop at the limit unless the limit is zero', () => {
    assert.equal(limitRows(14, 10), 10);
    assert.equal(limitRows(14, 0), 14);
});

test('which Enter sends depends on the setting', () => {
    assert.equal(sendsOnEnter({ shiftKey: true }, true), false);
    assert.equal(sendsOnEnter({}, true), true);
    assert.equal(sendsOnEnter({}, false), false);
    assert.equal(sendsOnEnter({ metaKey: true }, false), true);
});

test('Enter sends a message that holds text', () => {
    const { prompt, settings, emitted } = mount();
    const event = enter();

    prompt.keydown(event);
    assert.equal(event.prevented, true);

    settings.modelValue = '   ';
    prompt.keydown(enter());

    assert.deepEqual(emitted, [['submit']]);
});

test('a word still being composed never sends', () => {
    const { prompt, emitted } = mount();

    prompt.keydown(enter({ isComposing: true }));
    prompt.keydown(enter({ keyCode: 229 }));
    prompt.compositionEnd();
    prompt.keydown(enter());
    prompt.destroy();

    assert.deepEqual(emitted, []);
});

test('Escape leaves the field', () => {
    let blurred = false;
    const prompt = createChatPrompt({ read: () => ({}), emit() {}, elements: { field: () => ({ blur: () => { blurred = true; } }) } });

    prompt.keydown({ key: 'Escape' });

    assert.equal(blurred, true);
});
