import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCollapsible } from '../../src/core/display/collapsible.js';
import { activeSlide, createSwipeRow } from '../../src/core/display/swipeRow.js';

test('a collapsible builds its details on first opening and keeps them', () => {
    const settings = { open: false };
    const emitted = [];
    const collapsible = createCollapsible({ read: () => settings, emit: (name, value) => emitted.push([name, value]) });

    assert.equal(collapsible.view().opened, false);

    collapsible.toggle();
    settings.open = true;
    collapsible.sync();
    settings.open = false;
    collapsible.sync();

    assert.deepEqual(emitted, [['update:open', true]]);
    assert.equal(collapsible.view().opened, true);
});

test('the slide in view follows from the scroll position', () => {
    assert.equal(activeSlide(0, 332), 0);
    assert.equal(activeSlide(500, 332), 2);
    assert.equal(activeSlide(500, 0), 0);
});

test('a swipe row without a rail shows nothing', () => {
    assert.deepEqual(createSwipeRow({}).view(), { slides: 0, active: 0 });
});
