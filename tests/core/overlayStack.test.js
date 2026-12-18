import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isTopOverlay, overlayZIndex, registerOverlay, subscribeOverlayStack, unregisterOverlay } from '../../src/core/overlays/overlayStack.js';

test('each overlay opened later lies five layers above the one before', () => {
    const harbourMap = registerOverlay();
    const berthDetails = registerOverlay();

    assert.equal(overlayZIndex(harbourMap), 70);
    assert.equal(overlayZIndex(berthDetails), 75);
    assert.equal(isTopOverlay(berthDetails), true);
    assert.equal(isTopOverlay(harbourMap), false);

    unregisterOverlay(berthDetails);
    assert.equal(isTopOverlay(harbourMap), true);

    unregisterOverlay(harbourMap);
});

test('closing a lower overlay lets the upper one sink', () => {
    const tideTable = registerOverlay();
    const boatPicker = registerOverlay();

    unregisterOverlay(tideTable);

    assert.equal(overlayZIndex(boatPicker), 70);
    unregisterOverlay(boatPicker);
});

test('an overlay that never registered sits on the base layer', () => {
    assert.equal(overlayZIndex(-1), 70);
});

test('listeners hear every change until they stop', () => {
    let changes = 0;
    const stop = subscribeOverlayStack(() => {
        changes++;
    });

    const slipway = registerOverlay();
    unregisterOverlay(slipway);
    stop();
    unregisterOverlay(registerOverlay());

    assert.equal(changes, 2);
});
