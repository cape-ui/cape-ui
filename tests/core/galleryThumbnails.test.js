import assert from 'node:assert/strict';
import { test } from 'node:test';
import { centreOfScroll, centredLeft, createThumbnails, reachOf, shownThumbnails, spacerStyle, thumbnailRange, thumbnailShows } from '../../src/core/gallery/thumbnails.js';

function boats(count) {
    return Array.from({ length: count }, (_, number) => ({ src: `boats/dinghy-${number}.jpg` }));
}

function strip(settings) {
    const scrolled = [];
    const element = {
        clientWidth: 600,
        scrollLeft: 0,
        querySelector: () => ({ getBoundingClientRect: () => ({ width: 80 }) }),
        scrollTo: (target) => {
            scrolled.push(target);
            element.scrollLeft = target.left;
        },
    };

    globalThis.getComputedStyle = () => ({ columnGap: '6px', paddingLeft: '4px' });
    const thumbnails = createThumbnails({ read: () => settings, elements: { strip: () => element }, afterRender: (callback) => callback() });

    return { thumbnails, scrolled };
}

test('a short strip renders every thumbnail', () => {
    assert.deepEqual(thumbnailRange(12, 5), { start: 0, end: 12 });
    assert.deepEqual(thumbnailRange(25, 24), { start: 0, end: 25 });
});

test('a long strip renders a window around its centre, held inside the strip', () => {
    assert.deepEqual(thumbnailRange(500, 200), { start: 188, end: 213 });
    assert.deepEqual(thumbnailRange(500, 3), { start: 0, end: 25 });
    assert.deepEqual(thumbnailRange(500, 499), { start: 475, end: 500 });
    assert.deepEqual(thumbnailRange(500, 200, 30), { start: 170, end: 231 });
});

test('a wide strip renders half a strip beyond each of its ends', () => {
    assert.equal(reachOf(600, 86), 12);
    assert.equal(reachOf(2580, 86), 30);
    assert.equal(reachOf(600, 0), 12);
});

test('an entry without a thumb is drawn as a small copy and shown in full only where none can be made', () => {
    const large = { src: 'boats/ketch.jpg' };

    assert.equal(thumbnailShows({ ...large, thumb: 'boats/ketch-small.jpg' }, new Set()), 'picture');
    assert.equal(thumbnailShows(large, new Set()), 'copy');
    assert.equal(thumbnailShows(large, new Set([large.src])), 'picture');
    assert.equal(thumbnailShows({ src: 'boats/race.mp4', type: 'video', poster: 'boats/race.jpg' }, new Set()), 'copy');
    assert.equal(thumbnailShows({ src: 'boats/race.mp4', type: 'video' }, new Set()), 'frame');
    assert.equal(thumbnailShows({ src: 'boats/tour', type: 'embed' }, new Set()), 'blank');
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

    assert.deepEqual(scrolled, [{ left: 4 + 120 * 86 - 260, behavior: 'instant' }]);
    assert.deepEqual(thumbnails.view().range, { start: 108, end: 133 });

    settings.index = 250;
    thumbnails.sync();

    assert.deepEqual(scrolled[1], { left: 4 + 250 * 86 - 260, behavior: 'smooth' });

    thumbnails.followScroll();
    assert.deepEqual(thumbnails.view().range, { start: 238, end: 263 });

    thumbnails.sync();
    assert.equal(scrolled.length, 2);
});
