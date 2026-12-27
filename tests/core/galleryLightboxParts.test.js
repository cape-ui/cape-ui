import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filenameOf } from '../../src/core/gallery/download.js';
import { createDownloadMenu, downloadEntries } from '../../src/core/gallery/downloadMenu.js';
import { createIdleChrome } from '../../src/core/gallery/idleChrome.js';
import { focusWrap, keyAction, leftToSlider } from '../../src/core/gallery/lightboxKeys.js';
import { showInViewer, lightboxViewer, setViewerIndex, startIndex } from '../../src/core/gallery/lightboxViewer.js';
import { UNCLIPPED, originMorph } from '../../src/core/gallery/originMorph.js';
import { fittedSize, mergeTransitions, standsAsFitted } from '../../src/core/gallery/preview.js';
import { createSlideshow } from '../../src/core/gallery/slideshow.js';

const CHART = {
    src: 'charts/estuary.png',
    filename: 'estuary-chart.png',
    downloads: [
        { label: 'Screen', src: 'charts/estuary-1200.png' },
        { label: 'Print', src: 'charts/estuary-6000.png', filename: 'estuary-print.png' },
    ],
};

function key(name, overrides = {}) {
    return { key: name, ctrlKey: false, metaKey: false, altKey: false, composedPath: () => [], ...overrides };
}

test('a picture offers its listed sizes, or itself, under the best file name known', () => {
    assert.deepEqual(downloadEntries(CHART, true), [
        { label: 'Screen', src: 'charts/estuary-1200.png', filename: 'estuary-chart.png' },
        { label: 'Print', src: 'charts/estuary-6000.png', filename: 'estuary-print.png' },
    ]);
    assert.deepEqual(downloadEntries({ src: 'charts/bay.png', filename: 'bay.png' }, true), [{ label: '', src: 'charts/bay.png', filename: 'bay.png' }]);
    assert.deepEqual(downloadEntries(CHART, false), []);
    assert.deepEqual(downloadEntries(null, true), []);
    assert.deepEqual(downloadEntries({ type: 'embed', src: 'https://player.charts.test/embed/bay', poster: 'charts/bay.png' }, true), []);
});

test('a single file is saved at once and the button is busy meanwhile', async () => {
    const saved = [];
    let finish = null;
    const menu = createDownloadMenu({
        entries: () => downloadEntries({ src: 'charts/bay.png', filename: 'bay.png' }, true),
        save: (src, filename) => new Promise((resolve) => {
            saved.push([src, filename]);
            finish = resolve;
        }),
    });

    menu.press();
    assert.deepEqual(saved, [['charts/bay.png', 'bay.png']]);
    assert.deepEqual(menu.store.get(), { open: false, downloading: true });

    finish();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(menu.store.get().downloading, false);
});

test('several files open a menu that closes on a press beside it', (t) => {
    const heard = {};

    globalThis.window = { addEventListener: (type, listener) => (heard[type] = listener), removeEventListener: (type) => delete heard[type] };
    t.after(() => delete globalThis.window);

    const button = { name: 'button' };
    const menu = createDownloadMenu({ entries: () => downloadEntries(CHART, true), elements: { button: () => button, menu: () => null }, save: async () => {} });

    menu.press();
    assert.equal(menu.store.get().open, true);

    heard.pointerdown({ composedPath: () => [button] });
    assert.equal(menu.store.get().open, true);

    heard.pointerdown({ composedPath: () => [{ name: 'backdrop' }] });
    assert.equal(menu.store.get().open, false);
    assert.equal(heard.pointerdown, undefined);
});

test('the slideshow steps on its interval and stops where the row ends', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let berth = 0;
    const show = createSlideshow({ advance: () => ++berth < 3, interval: () => 4000, waits: () => false });

    show.start();
    assert.deepEqual(show.store.get(), { playing: true, key: 1 });

    t.mock.timers.tick(4000);
    assert.deepEqual([berth, show.store.get().key], [1, 2]);

    t.mock.timers.tick(4000);
    t.mock.timers.tick(4000);
    assert.deepEqual([berth, show.store.get().playing], [3, false]);
});

test('the slideshow waits on a video, which moves it on when it ends', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let steps = 0;
    const show = createSlideshow({ advance: () => (steps++, true), interval: () => 4000, waits: () => true });

    show.start();
    t.mock.timers.tick(20000);
    assert.equal(steps, 0);

    show.advanceNow();
    assert.equal(steps, 1);
    assert.equal(show.store.get().playing, true);
});

test('the controls fade when left alone, unless something rests on them', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const harbour = { idle: true, busy: false };
    const chrome = createIdleChrome({ hidesWhenIdle: () => harbour.idle, mayHide: () => harbour.idle, inUse: () => harbour.busy });

    chrome.wake();
    t.mock.timers.tick(2500);
    assert.equal(chrome.store.get().hidden, true);

    chrome.wake();
    assert.equal(chrome.store.get().hidden, false);
    harbour.busy = true;
    t.mock.timers.tick(2500);
    assert.equal(chrome.store.get().hidden, false);

    harbour.busy = false;
    chrome.toggle();
    assert.equal(chrome.store.get().hidden, true);
    chrome.toggle();
    chrome.rest();
    t.mock.timers.tick(2500);
    assert.equal(chrome.store.get().hidden, false);
});

test('keys name what the viewer does, and a video adds its own', () => {
    assert.equal(keyAction(key('ArrowLeft'), false), 'previous');
    assert.equal(keyAction(key('='), false), 'zoomIn');
    assert.equal(keyAction(key(' '), false), 'toggleSlideshow');
    assert.equal(keyAction(key(' '), true), 'toggleVideo');
    assert.equal(keyAction(key('m'), false), null);
    assert.equal(keyAction(key('M'), true), 'toggleMute');
    assert.equal(keyAction(key(','), true), 'frameBack');
    assert.equal(keyAction(key('.', { ctrlKey: true }), true), null);
    assert.equal(keyAction(key('Escape', { metaKey: true }), true), 'escape');
    assert.equal(keyAction(key('constructor'), true), null);
});

test('the arrow keys stay with a slider that holds the focus', () => {
    const seekBar = { getAttribute: (name) => (name === 'role' ? 'slider' : null) };

    assert.equal(leftToSlider(key('ArrowLeft', { composedPath: () => [seekBar, {}] })), true);
    assert.equal(leftToSlider(key('Escape', { composedPath: () => [seekBar] })), false);
    assert.equal(leftToSlider(key('ArrowRight')), false);
});

test('Tab wraps from the last control to the first and back', () => {
    const [close, zoom, next] = ['close', 'zoom', 'next'];

    assert.equal(focusWrap([close, zoom, next], next, false), close);
    assert.equal(focusWrap([close, zoom, next], close, true), next);
    assert.equal(focusWrap([close, zoom, next], zoom, false), null);
    assert.equal(focusWrap([], zoom, false), null);
});

test('a picture grows out of the place it has on the page', () => {
    const thumbnail = { left: 100, top: 100, width: 200, height: 200 };
    const shown = { left: 200, top: 0, width: 800, height: 600 };

    assert.deepEqual(originMorph(thumbnail, shown, 12), {
        transform: 'translate3d(-400px, -100px, 0) scale(0.3333333333333333)',
        clip: 'inset(0px 100px 0px 100px round 36px)',
    });
    assert.deepEqual(originMorph({ ...thumbnail, fit: 'contain' }, shown, 12), {
        transform: 'translate3d(-400px, -100px, 0) scale(0.25)',
        clip: 'inset(0px 0px 0px 0px round 0px)',
    });
    assert.equal(originMorph(null, shown, 12), null);
    assert.equal(originMorph({ ...thumbnail, width: 0 }, shown, 12), null);
    assert.equal(UNCLIPPED, 'inset(0px 0px 0px 0px round 8px)');
});

test('a preview is enlarged to the room, a full picture never beyond its own size', () => {
    const room = { width: 1000, height: 600 };

    assert.deepEqual(fittedSize(room, 300, 200, true), { width: 900, height: 600 });
    assert.deepEqual(fittedSize(room, 300, 200), { width: 300, height: 200 });
    assert.deepEqual(fittedSize(room, 3000, 2000), { width: 900, height: 600 });
});

test('a full picture of the same shape and width takes the place of its preview without a morph', () => {
    assert.equal(standsAsFitted({ width: 900, height: 600 }, { width: 900.4, height: 600.2 }), true);
    assert.equal(standsAsFitted({ width: 900, height: 600 }, { width: 700, height: 466 }), false);
    assert.equal(standsAsFitted({ width: 900, height: 600 }, { width: 900, height: 400 }), false);
});

test('transitions are joined, leaving out the ones that are off', () => {
    assert.equal(mergeTransitions('transform 350ms ease', 'width 250ms ease'), 'transform 350ms ease, width 250ms ease');
    assert.equal(mergeTransitions('none', undefined), '');
});

test('the shared viewer starts inside the list and ignores an empty one', () => {
    const boats = [{ src: 'boats/ketch.jpg' }, { src: 'boats/yawl.jpg' }];

    assert.equal(startIndex(9, 2), 1);
    assert.equal(startIndex(-3, 2), 0);
    assert.equal(showInViewer([], { start: 1 }), false);
    assert.equal(lightboxViewer.get().index, null);

    assert.equal(showInViewer(boats, { start: 5, loop: false }), true);
    assert.deepEqual(lightboxViewer.get(), { images: boats, options: { loop: false }, index: 1 });

    setViewerIndex(null);
    assert.equal(lightboxViewer.get().index, null);
});

test('a download is named after its file where there is no page to ask', () => {
    assert.equal(filenameOf('regatta/first%20buoy.jpg'), 'first buoy.jpg');
    assert.equal(filenameOf('https://harbour.test/photos/'), 'image');
});
