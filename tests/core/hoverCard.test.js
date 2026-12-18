import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHoverCard } from '../../src/core/overlays/hoverCard.js';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const mouse = { pointerType: 'mouse' };

function mount(overrides = {}) {
    const settings = { open: false, openDelay: 20, closeDelay: 20, disabled: false, ...overrides };
    const emitted = [];
    const card = createHoverCard({ read: () => settings, emit: (name, shown) => emitted.push(shown) });

    return { card, settings, emitted };
}

test('opens once the pointer has rested and closes after it left', async () => {
    const { card, emitted } = mount();

    card.enter(mouse);
    assert.equal(card.view().shown, false);

    await wait(40);
    assert.equal(card.view().shown, true);

    card.leave();
    await wait(40);

    assert.equal(card.view().shown, false);
    assert.deepEqual(emitted, [true, false]);
});

test('passing over the trigger does not flash the card', async () => {
    const { card, emitted } = mount();

    card.enter(mouse);
    card.leave();
    await wait(50);

    assert.deepEqual(emitted, []);
});

test('moving from the trigger into the card keeps it open', async () => {
    const { card, emitted } = mount({ open: true });

    card.leave();
    card.enter(mouse);
    await wait(50);

    assert.equal(card.view().shown, true);
    assert.deepEqual(emitted, []);
});

test('touch and a disabled card never open', async () => {
    const touched = mount({ openDelay: 0 });
    const disabled = mount({ openDelay: 0, disabled: true });

    touched.card.enter({ pointerType: 'touch' });
    disabled.card.enter(mouse);
    await wait(20);

    assert.equal(touched.card.view().shown, false);
    assert.equal(disabled.card.view().shown, false);
});

test('follows the open setting and closes when it gets disabled', () => {
    const { card, settings, emitted } = mount();

    settings.open = true;
    card.sync();
    assert.equal(card.view().shown, true);
    assert.deepEqual(emitted, []);

    settings.disabled = true;
    card.sync();

    assert.equal(card.view().shown, false);
    assert.deepEqual(emitted, [false]);

    settings.open = true;
    card.sync();
    assert.equal(card.view().shown, false);
});

test('a card taken off the page forgets its pending change', async () => {
    const { card, emitted } = mount();

    card.enter(mouse);
    card.destroy();
    await wait(40);

    assert.deepEqual(emitted, []);
});
