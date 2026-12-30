import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coveringArea, isReadable, requestSmallCopy, smallCopyOf } from '../../src/core/gallery/smallCopy.js';

const REFUSING = 'https://closed.example';
const asked = [];
const drawnOnPage = [];

globalThis.window = { location: { href: 'https://marina.example/boats', origin: 'https://marina.example' } };
globalThis.OffscreenCanvas = class {};
globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) };
globalThis.Worker = class {
    postMessage({ id, src, foreign }) {
        const refused = src.startsWith(REFUSING);

        asked.push({ src, foreign });
        setTimeout(() => this.onmessage({ data: { id, copy: refused ? null : { width: 192, height: 128, src }, reached: !refused } }));
    }
};
globalThis.Image = class {
    naturalWidth = 4000;
    naturalHeight = 3000;
    set src(address) {
        drawnOnPage.push(address);
        setTimeout(() => this.onload());
    }
};

function reset() {
    asked.length = 0;
    drawnOnPage.length = 0;
}

test('a picture of the own server is reduced in the worker, once', async () => {
    reset();

    const [first, second] = await Promise.all([requestSmallCopy('/boats/ketch.jpg'), requestSmallCopy('/boats/ketch.jpg')]);

    assert.equal(first, second);
    assert.equal(smallCopyOf('/boats/ketch.jpg'), first);
    assert.deepEqual(asked, [{ src: 'https://marina.example/boats/ketch.jpg', foreign: false }]);
    assert.deepEqual(drawnOnPage, []);
});

test('a server that allows reading has all its pictures reduced in the worker', async () => {
    reset();
    await Promise.all([1, 2, 3].map((number) => requestSmallCopy(`https://open.example/${number}.jpg`)));

    assert.equal(asked.length, 3);
    assert.ok(asked.every(({ foreign }) => foreign));
    assert.deepEqual(drawnOnPage, []);
});

test('a server that refuses is asked with one picture only and the page draws them all', async () => {
    reset();
    assert.equal(isReadable(`${REFUSING}/1.jpg`), true);

    const copies = await Promise.all([1, 2, 3].map((number) => requestSmallCopy(`${REFUSING}/${number}.jpg`)));

    assert.deepEqual(asked.map(({ src }) => src), [`${REFUSING}/1.jpg`]);
    assert.equal(drawnOnPage.length, 3);
    assert.ok(copies.every((copy) => copy.width === 192 && copy.height === 144));
    assert.equal(isReadable(`${REFUSING}/4.jpg`), false);
});

test('a picture nobody waits for any more is not loaded', async () => {
    reset();
    assert.equal(await requestSmallCopy('/boats/yawl.jpg', { wanted: () => false }), null);
    assert.deepEqual([asked, drawnOnPage], [[], []]);
});

test('a small copy fills a frame of another shape from its middle', () => {
    assert.deepEqual(coveringArea({ width: 300, height: 100 }, { width: 150, height: 100 }), [75, 0, 150, 100]);
    assert.deepEqual(coveringArea({ width: 150, height: 300 }, { width: 150, height: 100 }), [0, 100, 150, 100]);
});
