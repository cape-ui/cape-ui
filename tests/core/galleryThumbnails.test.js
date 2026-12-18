import assert from 'node:assert/strict';
import { test } from 'node:test';
import { centreOfScroll, centredLeft, createThumbnails, shownThumbnails, spacerStyle, thumbnailRange } from '../../src/core/gallery/thumbnails.js';

function boats(count) {
    return Array.from({ length: count }, (_, number) => ({ src: `boats/dinghy-${number}.jpg` }));
}

function strip(settings) {
    const scrolled = [];
    const element = {
        clientWidth: 600,
        scrollLeft: 0,
        querySelector: (selector) => (selector.includes('=') ? { offsetLeft: 900, offsetWidth: 80 } : null),
        scrollTo: (target) => scrolled.push(target),
    };
    const thumbnails = createThumbnails({ read: () => settings, elements: { strip: () => element }, afterRender: (callback) => callback() });

    return { thumbnails, scrolled };
}

test('a short strip renders every thumbnail', () => {
    assert.deepEqual(thumbnailRange(12, 5), { start: 0, end: 12 });
    assert.deepEqual(thumbnailRange(81, 80), { start: 0, end: 81 });
});

test('a long strip renders a window around its centre, held inside the strip', () => {
    assert.deepEqual(thumbnailRange(500, 200), { start: 160, end: 241 });
    assert.deepEqual(thumbnailRange(500, 3), { start: 0, end: 81 });
    assert.deepEqual(thumbnailRange(500, 499), { start: 419, end: 500 });
});

test('the rendered thumbnails keep their position in the whole list', () => {
    const shown = shownThumbnails(boats(6), { start: 2, end: 4 });

    assert.deepEqual(shown.map((entry) => entry.position), [2, 3]);
    assert.equal(shown[0].image.src, 'boats/dinghy-2.jpg');
});

test('a spacer is as wide as the thumbnails it stands for', () => {
    assert.equal(spacerStyle(3).width, 'calc(3 * (var(--cape-gallery-thumbnail-width) + 0.375rem) - 0.375rem)');
});

test('the centre follows the scroll position, and a thumbnail is scrolled to the middle', () => {
    assert.equal(centreOfScroll(4000, 600, 86), 50);
    assert.equal(centredLeft(900, 80, 600), 640);
    assert.equal(centredLeft(100, 80, 600), 0);
});

test('the strip scrolls to the current thumbnail at first and whenever it changes', () => {
    const settings = { images: boats(300), index: 120 };
    const { thumbnails, scrolled } = strip(settings);

    assert.deepEqual(scrolled, [{ left: 640, behavior: 'smooth' }]);
    assert.deepEqual(thumbnails.view().range, { start: 80, end: 161 });

    settings.index = 250;
    thumbnails.sync();

    assert.equal(scrolled.length, 2);
    assert.deepEqual(thumbnails.view().range, { start: 210, end: 291 });

    thumbnails.sync();
    assert.equal(scrolled.length, 2);
});
