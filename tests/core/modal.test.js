import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createModal, modalFills, modalPinsToTop } from '../../src/core/overlays/modal.js';

function mount(overrides = {}) {
    const settings = { closable: true, closeOnBackdrop: true, closeOnEscape: true, ...overrides };
    const closes = [];
    const modal = createModal({ read: () => settings, emit: (name) => closes.push(name) });

    return { modal, settings, closes };
}

const overlay = { name: 'overlay' };
const panel = { name: 'panel' };
const key = (name) => ({ key: name, stopped: false, stopPropagation() { this.stopped = true; }, preventDefault() {} });

test('only the two largest sizes fill the screen', () => {
    assert.deepEqual(['sm', 'md', 'lg', 'xl', 'full'].map(modalFills), [false, false, false, true, true]);
});

test('a short panel is pinned near the top, a tall or filling one is centred', () => {
    assert.equal(modalPinsToTop({ align: 'auto', fills: false, tall: false }), true);
    assert.equal(modalPinsToTop({ align: 'auto', fills: false, tall: true }), false);
    assert.equal(modalPinsToTop({ align: 'top', fills: false, tall: true }), true);
    assert.equal(modalPinsToTop({ align: 'center', fills: false, tall: false }), false);
    assert.equal(modalPinsToTop({ align: 'top', fills: true, tall: false }), false);
});

test('a click on the overlay closes only when the press started there', () => {
    const { modal, closes } = mount();

    modal.backdropPointerdown({ target: panel, currentTarget: overlay });
    modal.backdropClick({ target: overlay, currentTarget: overlay });
    assert.deepEqual(closes, []);

    modal.backdropPointerdown({ target: overlay, currentTarget: overlay });
    modal.backdropClick({ target: overlay, currentTarget: overlay });
    assert.deepEqual(closes, ['close']);

    modal.backdropClick({ target: overlay, currentTarget: overlay });
    assert.deepEqual(closes, ['close']);
});

test('the overlay and Escape can each be switched off', () => {
    const deaf = mount({ closeOnBackdrop: false, closeOnEscape: false });
    const escape = key('Escape');

    deaf.modal.backdropPointerdown({ target: overlay, currentTarget: overlay });
    deaf.modal.backdropClick({ target: overlay, currentTarget: overlay });
    deaf.modal.keydown(escape);

    assert.deepEqual(deaf.closes, []);
    assert.equal(escape.stopped, false);
});

test('Escape asks to close and goes no further', () => {
    const { modal, closes } = mount();
    const escape = key('Escape');

    modal.keydown(escape);

    assert.deepEqual(closes, ['close']);
    assert.equal(escape.stopped, true);
});

test('a modal that is not closable never asks to close', () => {
    const { modal, closes } = mount({ closable: false });

    modal.close();
    modal.keydown(key('Escape'));

    assert.deepEqual(closes, []);
});

test('rests on no layer of its own until it opens', () => {
    const { modal } = mount();

    assert.deepEqual(modal.view(), { tall: false, overlayStyle: {} });
});

test('reopening while it is still leaving keeps it on one layer', async () => {
    globalThis.document = { documentElement: { style: {}, clientWidth: 800 }, activeElement: null };
    globalThis.window = { innerWidth: 800, addEventListener() {}, removeEventListener() {} };

    const { modal, settings } = mount({ open: true });

    modal.sync();
    const layer = modal.view().overlayStyle.zIndex;

    for (let round = 0; round < 3; round++) {
        settings.open = false;
        modal.sync();
        settings.open = true;
        modal.sync();
    }

    modal.left();

    assert.equal(modal.view().overlayStyle.zIndex, layer);

    settings.open = false;
    modal.sync();
    modal.left();
    modal.destroy();

    assert.deepEqual(modal.view().overlayStyle, {});

    await new Promise((resolve) => setTimeout(resolve, 0));
    delete globalThis.document;
    delete globalThis.window;
});
