import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLightbox, dismissProgress, dismisses, gestureKind, isDoubleTap, mediaTransition, restingTransform } from '../../src/core/gallery/lightbox.js';

const REGATTA = [
    { src: 'regatta/start-line.jpg', caption: 'The start line', type: 'image' },
    { src: 'regatta/first-buoy.jpg', type: 'image', downloads: [{ label: 'Small', src: 'regatta/first-buoy-800.jpg', filename: 'buoy-small.jpg' }, { label: 'Large', src: 'regatta/first-buoy-4000.jpg', filename: 'buoy-large.jpg' }] },
    { src: 'regatta/finish.mp4', type: 'video', poster: 'regatta/finish.jpg' },
];

function page(t) {
    const heard = {};
    const root = { style: {}, clientWidth: 1280 };

    globalThis.window = { innerWidth: 1280, location: { href: 'http://harbour.test/' }, addEventListener: (type, listener) => (heard[type] = listener), removeEventListener: (type) => delete heard[type] };
    globalThis.document = { activeElement: null, documentElement: root, fullscreenEnabled: false, addEventListener() {}, removeEventListener() {} };
    globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 16);
    globalThis.Image = class {
        decode() {
            return new Promise(() => {});
        }
    };
    t.mock.timers.enable({ apis: ['setTimeout'] });
    t.after(() => ['window', 'document', 'requestAnimationFrame', 'Image'].forEach((name) => delete globalThis[name]));

    return { heard, root };
}

function mount(overrides = {}) {
    const settings = { images: REGATTA, index: null, origin: null, loop: true, thumbnails: true, reserveThumbnails: false, slideshowInterval: 4000, maxZoom: 4, originRadius: 12, downloadable: true, autoplay: true, closable: true, immersive: false, ...overrides };
    const emitted = [];
    const lightbox = createLightbox({
        read: () => settings,
        emit: (name, payload) => {
            emitted.push(payload === undefined ? [name] : [name, payload]);

            if (name === 'update:index') {
                settings.index = payload;
            }
        },
        afterRender: (callback) => callback(),
    });

    return { lightbox, settings, emitted };
}

function key(name) {
    return { key: name, ctrlKey: false, metaKey: false, altKey: false, composedPath: () => [], preventDefault() {}, stopPropagation() {} };
}

async function settled() {
    await new Promise((resolve) => setImmediate(resolve));
}

test('pulling the picture down dims the backdrop up to a limit', () => {
    assert.equal(dismissProgress(0), 0);
    assert.equal(dismissProgress(-150), 0.5);
    assert.equal(dismissProgress(900), 1);
});

test('the resting picture stands where zoom and pull put it', () => {
    assert.equal(restingTransform({ x: 10, y: 20, scale: 2 }, 0), 'translate3d(10px, 20px, 0) scale(2)');
    assert.equal(restingTransform({ x: 0, y: 0, scale: 1 }, 300), 'translate3d(0px, 300px, 0) scale(0.75)');
});

test('a drag pans a zoomed picture, swipes sideways, and pulls down to close where that is allowed', () => {
    assert.equal(gestureKind(4, 30, true, true), 'pan');
    assert.equal(gestureKind(30, 4, false, true), 'swipe');
    assert.equal(gestureKind(4, 30, false, true), 'dismiss');
    assert.equal(gestureKind(4, 30, false, false), 'swipe');
});

test('a pull closes by distance or by speed', () => {
    assert.equal(dismisses(130, 0), true);
    assert.equal(dismisses(-40, -0.9), true);
    assert.equal(dismisses(60, 0.2), false);
});

test('a second tap counts as a double tap when it is soon and close', () => {
    const first = { time: 1000, x: 200, y: 200 };

    assert.equal(isDoubleTap(1200, { x: 210, y: 195 }, first), true);
    assert.equal(isDoubleTap(1400, { x: 210, y: 195 }, first), false);
    assert.equal(isDoubleTap(1200, { x: 260, y: 200 }, first), false);
});

test('the picture moves, unclips and fades over one duration', () => {
    assert.equal(mediaTransition(250), 'transform 250ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 250ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease-out');
});

test('a viewer that is closed shows nothing and needs no page', () => {
    const { lightbox } = mount({ index: 1 });

    assert.deepEqual(lightbox.view(), { isOpen: false, slides: [], downloads: [] });
    lightbox.sync();
    assert.equal(lightbox.view().isOpen, false);
});

test('a viewer put on the page with a picture chosen opens on that picture', (t) => {
    page(t);

    const { lightbox } = mount({ index: 1 });

    lightbox.mount();

    assert.equal(lightbox.view().isOpen, true);
    assert.deepEqual(lightbox.view().slides.map((slide) => [slide.kind, slide.source]), [['still', 'regatta/start-line.jpg'], ['image', 'regatta/first-buoy.jpg'], ['still', 'regatta/finish.jpg']]);
    lightbox.destroy();
});

test('opens on the given picture, locks the page and fades in', async (t) => {
    const { heard, root } = page(t);
    const { lightbox, settings } = mount();

    settings.index = 1;
    lightbox.sync();

    assert.equal(lightbox.view().isOpen, true);
    assert.equal(lightbox.view().isVisible, false);
    assert.equal(root.style.overflow, 'hidden');
    assert.equal(typeof heard.keydown, 'function');
    assert.deepEqual(lightbox.view().slides.map((slide) => [slide.kind, slide.source]), [['still', 'regatta/start-line.jpg'], ['image', 'regatta/first-buoy.jpg'], ['still', 'regatta/finish.jpg']]);
    assert.deepEqual(lightbox.view().downloads.map((entry) => entry.filename), ['buoy-small.jpg', 'buoy-large.jpg']);

    await settled();
    assert.equal(lightbox.view().currentStyle.transform, 'translate3d(0, 12px, 0) scale(0.96)');
    assert.equal(lightbox.view().showThumbnails, true);

    t.mock.timers.tick(16);
    t.mock.timers.tick(16);
    assert.equal(lightbox.view().isVisible, true);
    assert.equal(lightbox.view().chromeVisible, true);

    t.mock.timers.tick(350);
    assert.equal(lightbox.view().currentStyle.transform, 'translate3d(0px, 0px, 0) scale(1)');
    assert.equal(lightbox.view().currentStyle.cursor, 'zoom-in');

    lightbox.destroy();
    assert.equal(root.style.overflow, '');
});

test('steps with the arrow keys and reports the picture it arrived on', async (t) => {
    const { heard } = page(t);
    const { lightbox, settings, emitted } = mount();

    settings.index = 0;
    lightbox.sync();
    await settled();

    heard.keydown(key('ArrowRight'));
    assert.equal(lightbox.view().target, 1);
    assert.deepEqual(emitted, []);

    t.mock.timers.tick(350);
    lightbox.sync();
    assert.deepEqual(emitted, [['update:index', 1]]);
    assert.equal(lightbox.view().current.src, 'regatta/first-buoy.jpg');

    lightbox.destroy();
});

test('Escape closes the download menu first, then the viewer, which hands the page back', async (t) => {
    const { heard, root } = page(t);
    const { lightbox, settings, emitted } = mount();

    settings.index = 1;
    lightbox.sync();
    await settled();
    t.mock.timers.tick(16);
    t.mock.timers.tick(16);
    t.mock.timers.tick(350);

    lightbox.pressDownload();
    assert.equal(lightbox.view().downloadMenuOpen, true);

    heard.keydown(key('Escape'));
    assert.equal(lightbox.view().downloadMenuOpen, false);
    assert.equal(lightbox.view().isOpen, true);

    heard.keydown(key('Escape'));
    assert.equal(lightbox.view().showPlayButton, false);
    t.mock.timers.tick(16);
    t.mock.timers.tick(16);
    assert.equal(lightbox.view().isVisible, false);

    t.mock.timers.tick(290);
    assert.equal(lightbox.view().isOpen, false);
    assert.equal(root.style.overflow, '');
    assert.equal(heard.keydown, undefined);
    assert.deepEqual(emitted, [['update:index', null], ['close']]);
});

test('a viewer that may not be closed ignores Escape', async (t) => {
    const { heard } = page(t);
    const { lightbox, settings } = mount({ closable: false });

    settings.index = 0;
    lightbox.sync();
    await settled();

    heard.keydown(key('Escape'));
    t.mock.timers.tick(400);
    assert.equal(lightbox.view().isOpen, true);

    lightbox.destroy();
});

test('the slideshow moves on by itself and a manual step stops it', async (t) => {
    const { heard } = page(t);
    const { lightbox, settings } = mount();

    settings.index = 0;
    lightbox.sync();
    await settled();

    heard.keydown(key(' '));
    assert.equal(lightbox.view().slideshowPlaying, true);
    assert.equal(lightbox.view().showProgress, true);

    t.mock.timers.tick(4000);
    assert.equal(lightbox.view().target, 1);

    heard.keydown(key('ArrowLeft'));
    assert.equal(lightbox.view().slideshowPlaying, false);

    lightbox.destroy();
});

test('a video in front offers no zoom and takes Space for itself', async (t) => {
    const { heard } = page(t);
    const { lightbox, settings } = mount({ autoplay: false });
    const calls = [];
    const film = { tagName: 'VIDEO', style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }), paused: true, readyState: 1, getAttribute: () => 'regatta/finish.mp4', play: () => (calls.push('play'), Promise.resolve()), pause: () => calls.push('pause') };

    settings.index = 2;
    lightbox.sync();
    lightbox.bindMedia(film);
    await settled();

    assert.equal(lightbox.view().currentIsVideo, true);
    assert.equal(lightbox.view().slides[1].kind, 'video');

    heard.keydown(key('+'));
    assert.equal(lightbox.view().zoomed, false);

    heard.keydown(key(' '));
    assert.deepEqual(calls, ['play']);
    assert.equal(lightbox.view().slideshowPlaying, false);

    lightbox.video.listeners.play();
    assert.equal(lightbox.view().videoPlaying, true);

    lightbox.destroy();
});

const FILM = { type: 'embed', src: 'https://player.regatta.test/embed/finish?autoplay=1', poster: 'regatta/finish-film.jpg', caption: 'Finish from the committee boat' };

function frame() {
    return { tagName: 'DIV', style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }) };
}

function grownIn(t) {
    t.mock.timers.tick(16);
    t.mock.timers.tick(16);
    t.mock.timers.tick(350);
}

test('an embedded player waits for the play button, offers no zoom or download and unloads on leaving', async (t) => {
    page(t);
    const { lightbox, settings } = mount({ images: [FILM, ...REGATTA], autoplay: false });

    settings.index = 0;
    lightbox.sync();
    lightbox.bindMedia(frame());
    await settled();
    grownIn(t);

    assert.equal(lightbox.view().slides[1].kind, 'poster');
    assert.equal(lightbox.view().slides[1].source, 'regatta/finish-film.jpg');
    assert.equal(lightbox.view().slides[1].frame['--cape-gallery-player-ratio'], String(16 / 9));
    assert.equal(lightbox.view().currentIsPlayable, true);
    assert.equal(lightbox.view().currentIsVideo, false);
    assert.equal(lightbox.view().showPlayButton, true);
    assert.deepEqual(lightbox.view().downloads, []);

    lightbox.playVideo();
    assert.equal(lightbox.view().slides[1].kind, 'embed');
    assert.equal(lightbox.view().slides[1].source, FILM.src);
    assert.equal(lightbox.view().showPlayButton, false);

    lightbox.next();
    lightbox.sync();
    t.mock.timers.tick(400);
    lightbox.sync();
    assert.equal(lightbox.view().target, 1);
    assert.equal(lightbox.view().slides[0].kind, 'poster');

    lightbox.destroy();
});

test('an embedded player starts once the picture has grown into place, and not during a slideshow', async (t) => {
    page(t);
    const { lightbox, settings } = mount({ images: [REGATTA[0], FILM] });

    settings.index = 1;
    lightbox.sync();
    lightbox.bindMedia(frame());
    await settled();
    assert.equal(lightbox.view().slides[1].kind, 'poster');

    grownIn(t);
    assert.equal(lightbox.view().slides[1].kind, 'embed');

    lightbox.previous();
    lightbox.sync();
    t.mock.timers.tick(400);
    lightbox.sync();
    lightbox.toggleSlideshow();
    t.mock.timers.tick(4000);
    lightbox.sync();
    t.mock.timers.tick(400);
    lightbox.sync();
    assert.equal(lightbox.view().target, 1);
    assert.equal(lightbox.view().slides[1].kind, 'poster');
    assert.equal(lightbox.view().slideshowPlaying, true);

    lightbox.destroy();
});

test('a viewer removed while it closes hands the page back once, not twice', async (t) => {
    const { heard, root } = page(t);
    const { lockPageScroll, unlockPageScroll } = await import('../../src/core/behaviour/scrollLock.js');
    const { lightbox, settings } = mount();

    lockPageScroll();
    settings.index = 1;
    lightbox.sync();
    await settled();
    t.mock.timers.tick(16);
    t.mock.timers.tick(16);
    t.mock.timers.tick(350);

    heard.keydown(key('Escape'));
    lightbox.destroy();
    t.mock.timers.tick(400);

    assert.equal(root.style.overflow, 'hidden');

    unlockPageScroll();
    assert.equal(root.style.overflow, '');
});
