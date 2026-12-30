import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGallery } from '../../src/core/gallery/gallery.js';
import { dominantAxis, distance, midpoint, speed } from '../../src/core/gallery/pointer.js';
import { SLIDE_DURATION } from '../../src/core/gallery/slider.js';
import { stageAmbient, stageFit } from '../../src/core/gallery/stageFit.js';
import { barShare, knownSize } from '../../src/core/gallery/ambient.js';

const PORTRAIT = { left: '#336699', right: '#993366', top: '#222222', bottom: '#dddddd', width: 400, height: 900 };
const NEAR_STAGE = { ...PORTRAIT, width: 1500, height: 1010 };

const HARBOUR = [
    { src: 'harbour/north-quay.jpg', caption: 'North quay at low tide', type: 'image' },
    { src: 'harbour/lighthouse.jpg', caption: 'The lighthouse', type: 'image', ambient: PORTRAIT },
    { src: 'harbour/ferry.mp4', type: 'video', poster: 'harbour/ferry.jpg' },
    { src: 'harbour/slipway.jpg', type: 'image' },
];

function mount(overrides = {}, track = null) {
    const settings = { images: HARBOUR, start: 0, aspect: '3 / 2', fit: 'ambient', loop: true, lightbox: true, captions: true, ...overrides };
    const emitted = [];
    const stage = { clientWidth: 600, captured: [], setPointerCapture(id) { this.captured.push(id); }, getBoundingClientRect: () => ({ left: 10, top: 20, width: 600, height: 400 }) };
    const gallery = createGallery({ read: () => settings, emit: (name, index) => emitted.push(index), elements: { stage: () => stage, track: () => track } });

    return { gallery, settings, emitted, stage };
}

function pointer(x, y = 0, overrides = {}) {
    return { button: 0, pointerId: 1, clientX: x, clientY: y, ...overrides };
}

test('pointer geometry', () => {
    assert.equal(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
    assert.deepEqual(midpoint({ x: 0, y: 10 }, { x: 4, y: 20 }), { x: 2, y: 15 });
    assert.equal(dominantAxis(9, 4), 'x');
    assert.equal(dominantAxis(4, 4), 'y');
    assert.equal(speed(30, 60), 0.5);
    assert.equal(speed(30, 0), 30);
});

test('a picture is cropped only when asked to or when it nearly has the shape of the stage', () => {
    assert.equal(stageFit('cover', null, 1.5), 'cover');
    assert.equal(stageFit('ambient', NEAR_STAGE, 1.5), 'cover');
    assert.equal(stageFit('ambient', PORTRAIT, 1.5), 'contain');
    assert.equal(stageFit('contain', NEAR_STAGE, 1.5), 'contain');
});

test('an ambient bar is the share of the stage the picture leaves free on each side', () => {
    assert.equal(barShare({ width: 1000, height: 1500 }, 1.5).toFixed(4), '0.2778');
    assert.equal(barShare({ width: 1800, height: 600 }, 1.5).toFixed(4), '0.2500');
    assert.equal(barShare({ width: 1500, height: 1000 }, 1.5), 0);
});

test('a loaded picture is measured for its bars and the measure is kept', () => {
    const { gallery } = mount({ images: [{ src: 'harbour/mast.jpg', type: 'image' }, ...HARBOUR] });

    assert.equal(gallery.view().slides[1].ambient, null);

    gallery.stillLoaded(gallery.view().slides[1].image, { target: { naturalWidth: 600, naturalHeight: 1200 } });
    assert.equal(gallery.view().slides[1].ambient.axis, 'x');
    assert.equal(knownSize({ src: 'harbour/mast.jpg' }).width, 600);
});

test('a picture that loaded before the gallery was mounted is measured on mounting', () => {
    globalThis.ResizeObserver = class { observe() {} disconnect() {} };

    const loaded = { complete: true, naturalWidth: 500, naturalHeight: 1000 };
    const waiting = { complete: false, naturalWidth: 0, naturalHeight: 0 };
    const slot = (element) => ({ querySelector: () => element });
    const images = [{ src: 'harbour/buoy.jpg', type: 'image' }, { src: 'harbour/crane.jpg', type: 'image' }, { src: 'harbour/pier.jpg', type: 'image' }];
    const { gallery } = mount({ images }, { children: [slot(waiting), slot(loaded), slot(waiting)] });

    gallery.mount();
    assert.equal(gallery.view().slides[1].ambient.axis, 'x');
    assert.equal(gallery.view().slides[2].ambient, null);

    gallery.destroy();
    delete globalThis.ResizeObserver;
});

test('a second gallery with the same picture draws its bars too', () => {
    const images = [{ src: 'harbour/winch.jpg', type: 'image' }];
    const galleries = [mount({ images }).gallery, mount({ images }).gallery];
    const redrawn = [];

    galleries.forEach((gallery, index) => gallery.subscribe(() => redrawn.push(index)));
    galleries.forEach((gallery) => gallery.stillLoaded(images[0], { target: { naturalWidth: 500, naturalHeight: 1000 } }));

    assert.deepEqual(redrawn, [0, 1]);
});

test('until it is mounted, a gallery draws what a server knows', () => {
    globalThis.ResizeObserver = class { observe() {} disconnect() {} };

    const images = [{ src: 'harbour/ladder.jpg', type: 'image' }];

    mount({ images }).gallery.stillLoaded(images[0], { target: { naturalWidth: 500, naturalHeight: 1000 } });

    const { gallery } = mount({ images });

    assert.equal(gallery.view().slides[1].ambient, null);
    gallery.mount();
    assert.equal(gallery.view().slides[1].ambient.axis, 'x');

    gallery.destroy();
    delete globalThis.ResizeObserver;
});

test('ambient bars stand beside a picture that leaves room, and beside a video from its poster', () => {
    assert.equal(stageAmbient('ambient', HARBOUR[1], PORTRAIT, 1.5).axis, 'x');
    assert.equal(stageAmbient('ambient', HARBOUR[1], NEAR_STAGE, 1.5), null);
    assert.equal(stageAmbient('ambient', HARBOUR[2], PORTRAIT, 1.5).style['--cape-gallery-ambient-bar'], '35.185%');
    assert.equal(stageAmbient('contain', HARBOUR[1], PORTRAIT, 1.5), null);
});

test('a video without a poster takes its bars from a frame of its own', () => {
    const bare = stageAmbient('ambient', { src: 'harbour/ferry.mp4', type: 'video' }, PORTRAIT, 1.5);

    assert.equal(bare.axis, 'x');
    assert.equal(stageAmbient('ambient', { src: 'harbour/quay', type: 'embed' }, PORTRAIT, 1.5), null);
});

function drawingBoard(t) {
    const drawn = [];
    const canvas = () => ({ width: 0, height: 0, isConnected: true, getContext: function () { return { fillRect() {}, drawImage: (source, ...area) => drawn.push({ source, area, canvas: this }) }; } });

    globalThis.document = { createElement: canvas };
    t.after(() => delete globalThis.document);

    return { drawn, canvas };
}

test('a picture is reduced once and its outermost pixels are drawn into each bar', (t) => {
    const { drawn, canvas } = drawingBoard(t);
    const picture = { src: 'harbour/dredger.jpg', type: 'image' };
    const { gallery } = mount({ images: [picture, ...HARBOUR] });
    const element = { naturalWidth: 900, naturalHeight: 1600 };
    const start = canvas();
    const end = canvas();

    gallery.edge(start, picture, 'x', 'start');
    assert.equal(drawn.length, 0);

    gallery.stillLoaded(picture, { target: element });
    assert.deepEqual(drawn.slice(0, 3).map(({ area }) => area), [
        [0, 0, 900, 1600, 0, 0, 256, 256],
        [0, 0, 256, 256, 0, 0, 32, 32],
        [0, 0, 1, 32, 0, 0, 1, 32],
    ]);
    assert.equal(drawn.at(-1).canvas, start);
    assert.deepEqual([start.width, start.height], [1, 96]);

    const forOneBar = drawn.length - 2;

    gallery.edge(end, picture, 'x', 'end');
    assert.deepEqual(drawn[forOneBar + 2].area, [31, 0, 1, 32, 0, 0, 1, 32]);

    gallery.stillLoaded(picture, { target: element });
    gallery.edge(start, picture, 'x', 'start');
    gallery.edge(end, picture, 'x', 'end');
    assert.equal(drawn.length, 2 + forOneBar * 2);
});

test('bars are prepared for the picture in sight and its two neighbours only, and a picture without bars is never drawn', (t) => {
    const { drawn } = drawingBoard(t);
    const fleet = Array.from({ length: 120 }, (_, number) => ({ src: `harbour/fleet-${number}.jpg`, type: 'image', ambient: PORTRAIT }));
    const { gallery } = mount({ images: fleet, start: 60 });

    assert.deepEqual(gallery.view().slides.map(({ image }) => image), [fleet[59], fleet[60], fleet[61]]);

    gallery.stillLoaded(fleet[61], { target: { naturalWidth: 900, naturalHeight: 1600 } });
    assert.equal(drawn.length, 0, 'a neighbour is not drawn at once');

    gallery.stillLoaded(fleet[60], { target: { naturalWidth: 900, naturalHeight: 1600 } });
    assert.ok(drawn.length > 0);

    const before = drawn.length;
    const level = { src: 'harbour/level.jpg', type: 'image' };
    const other = mount({ images: [level] }).gallery;

    other.stillLoaded(level, { target: { naturalWidth: 1500, naturalHeight: 1000 } });
    assert.equal(drawn.length, before);
});

test('a video without a poster draws its bars from its first frame', (t) => {
    const { drawn, canvas } = drawingBoard(t);
    const film = { src: 'harbour/dredger.mp4', type: 'video' };
    const { gallery } = mount({ images: [film, ...HARBOUR] });

    const bar = canvas();

    gallery.edge(bar, film, 'y', 'end');
    gallery.frameLoaded(film, { target: { videoWidth: 1600, videoHeight: 900, readyState: 1 } });
    assert.equal(drawn.length, 0);

    gallery.frameLoaded(film, { target: { videoWidth: 1600, videoHeight: 900, readyState: 2 } });
    assert.deepEqual(drawn[2].area, [0, 31, 32, 1, 0, 0, 32, 1]);
    assert.equal(drawn.at(-1).canvas, bar);
    assert.deepEqual([bar.width, bar.height], [96, 1]);
});

test('a poster in front of a player is loaded for its bars once', (t) => {
    const { drawn, canvas } = drawingBoard(t);
    const requested = [];

    globalThis.Image = class {
        naturalWidth = 1280;
        naturalHeight = 720;
        set src(address) { requested.push(address); this.onload(); }
    };
    t.after(() => delete globalThis.Image);

    const { gallery } = mount({ images: [{ ...TOUR, poster: 'harbour/tour-bars.jpg' }] });
    const image = gallery.view().slides[1].image;

    gallery.edge(canvas(), image, 'y', 'start');
    gallery.edge(canvas(), image, 'y', 'end');
    assert.deepEqual(requested, ['harbour/tour-bars.jpg']);
    assert.equal(drawn.filter(({ area }) => area[2] === 1280).length, 1);
});

test('a video without a poster is measured by its own address', () => {
    const film = { src: 'harbour/tug.mp4', type: 'video' };
    const { gallery } = mount({ images: [film, ...HARBOUR] });

    assert.equal(gallery.view().slides[1].ambient, null);

    gallery.videoLoaded(film, { target: { videoWidth: 720, videoHeight: 1280 } });
    assert.equal(gallery.view().slides[1].ambient.axis, 'x');
});

test('a video playing on the stage takes its bars from its own measure, beside its poster', () => {
    const upright = { src: 'harbour/crane.mp4', type: 'video', poster: 'harbour/crane.jpg' };
    const { gallery } = mount({ images: [upright, ...HARBOUR], lightbox: false });

    assert.equal(gallery.view().slides[1].shows, 'video');
    assert.equal(gallery.view().slides[1].ambient, null);

    gallery.videoLoaded(upright, { target: { videoWidth: 720, videoHeight: 1280 } });
    assert.equal(gallery.view().slides[1].ambient.axis, 'x');

    gallery.videoLoaded(upright, { target: { videoWidth: 1500, videoHeight: 1000 } });
    assert.equal(gallery.view().slides[1].ambient, null);
    assert.equal(gallery.view().slides[1].fit, 'cover');

    const plain = mount({ images: [upright, ...HARBOUR], lightbox: false, fit: 'contain' }).gallery;
    plain.videoLoaded(upright, { target: { videoWidth: 720, videoHeight: 1280 } });
    assert.equal(plain.view().slides[1].ambient, null);
});

test('the view holds the current picture between its neighbours', () => {
    const { gallery } = mount();
    const view = gallery.view();

    assert.deepEqual(view.slides.map((slide) => slide.image?.src), ['harbour/slipway.jpg', 'harbour/north-quay.jpg', 'harbour/lighthouse.jpg']);
    assert.equal(view.caption, 'North quay at low tide');
    assert.equal(view.slides[2].ambient.axis, 'x');
    assert.equal(view.resting, true);
    assert.equal(view.showPlayBadge, false);
});

test('without a loop the first picture has nothing before it', () => {
    const { gallery } = mount({ loop: false });

    assert.equal(gallery.view().prevIndex, null);
    assert.equal(gallery.view().slides[0].image, null);
});

test('a step is reported once the slide has arrived', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { gallery, emitted } = mount();

    gallery.step(1);
    assert.equal(gallery.view().target, 1);
    assert.equal(gallery.view().caption, 'The lighthouse');
    gallery.sync();
    assert.deepEqual(emitted, []);

    t.mock.timers.tick(SLIDE_DURATION);
    gallery.sync();
    assert.deepEqual(emitted, [1]);
});

test('a new list starts from its first picture', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { gallery, settings } = mount({ start: 2 });

    assert.equal(gallery.view().index, 2);
    settings.images = HARBOUR.slice(0, 3);
    gallery.sync();

    assert.equal(gallery.view().index, 0);
});

test('a sideways drag follows the pointer and steps on release', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { gallery, stage } = mount();

    gallery.pointerDown(pointer(300));
    gallery.pointerMove(pointer(296));
    assert.equal(gallery.view().trackStyle.transform, 'translate3d(0px, 0, 0)');

    gallery.pointerMove(pointer(200, 3));
    assert.deepEqual(stage.captured, [1]);
    assert.equal(gallery.view().trackStyle.transform, 'translate3d(-100px, 0, 0)');
    assert.equal(gallery.view().resting, false);

    gallery.pointerUp(pointer(200, 3));
    assert.equal(gallery.view().target, 1);
});

test('a tap opens the full-screen view on the shown picture, a vertical drag does nothing', () => {
    const { gallery } = mount();

    gallery.pointerDown(pointer(300));
    gallery.pointerMove(pointer(302, 60));
    gallery.pointerUp(pointer(302, 60));
    assert.equal(gallery.view().lightboxIndex, null);

    gallery.pointerDown(pointer(300));
    gallery.pointerUp(pointer(300));
    assert.equal(gallery.view().lightboxIndex, 0);
});

test('the full-screen view hands back the picture it closed on', () => {
    const { gallery } = mount();

    gallery.openLightbox();
    gallery.lightboxChanged(3);
    assert.equal(gallery.view().index, 3);

    gallery.lightboxChanged(null);
    assert.equal(gallery.view().lightboxIndex, null);
    assert.equal(gallery.view().index, 3);
    assert.deepEqual(gallery.originOf(), { left: 10, top: 20, width: 600, height: 400, fit: 'contain' });
});

test('the full-screen view learns whether a picture fills the stage or stands whole in it', () => {
    const images = [{ src: 'harbour/crane-upright.jpg', ambient: PORTRAIT }, { src: 'harbour/pier-wide.jpg', ambient: NEAR_STAGE }, { ...TOUR }];
    const fits = (settings) => images.map((_, index) => mount({ images, ...settings }).gallery.originOf(index).fit);

    assert.deepEqual(fits({}), ['contain', 'cover', 'contain']);
    assert.deepEqual(fits({ fit: 'cover' }), ['cover', 'cover', 'cover']);
    assert.deepEqual(fits({ fit: 'contain' }), ['contain', 'contain', 'contain']);
});

test('with the full-screen view off a video plays on the stage and shows no caption badge', () => {
    const { gallery } = mount({ lightbox: false, start: 2 });
    const calls = [];

    gallery.video.bind({ paused: true, play: () => (calls.push('play'), Promise.resolve()), pause: () => calls.push('pause') });
    assert.equal(gallery.view().inlineVideo, true);
    assert.equal(gallery.view().playerShown, true);
    assert.equal(gallery.view().showPlayBadge, true);

    gallery.pointerDown(pointer(300));
    gallery.pointerUp(pointer(300));
    assert.deepEqual(calls, ['play']);

    gallery.video.listeners.play();
    assert.equal(gallery.view().showPlayBadge, false);
});

const TOUR = { type: 'embed', src: 'https://player.harbour.test/embed/tour?autoplay=1', poster: 'harbour/tour.jpg', caption: 'Harbour tour' };

test('an embedded player shows its poster with the play badge until the stage is clicked', () => {
    const { gallery } = mount({ images: [TOUR, ...HARBOUR] });

    assert.equal(gallery.view().slides[1].shows, 'poster');
    assert.equal(gallery.view().showPlayBadge, true);

    gallery.pointerDown(pointer(300));
    gallery.pointerUp(pointer(300));
    assert.equal(gallery.view().lightboxIndex, 0);
    assert.equal(gallery.view().slides[1].shows, 'poster');
});

test('an embedded player stands in a frame of its own shape, the stage around it filled from the poster', () => {
    const ratioOf = (slide) => Number(slide.player['--cape-gallery-player-ratio']);
    const short = { ...TOUR, aspect: '9 / 16' };

    const wide = mount({ images: [TOUR, ...HARBOUR] }).gallery.view().slides[1];
    assert.equal(ratioOf(wide), 16 / 9);
    assert.equal(wide.ambient.axis, 'y');

    const upright = mount({ images: [short, ...HARBOUR] }).gallery.view().slides[1];
    assert.equal(ratioOf(upright), 9 / 16);
    assert.equal(upright.ambient.axis, 'x');
    assert.equal(upright.ambient.style['--cape-gallery-ambient-bar'], `${(((1 - (9 / 16) / 1.5) / 2) * 100).toFixed(3)}%`);

    const plain = mount({ images: [short, ...HARBOUR], fit: 'contain' }).gallery.view().slides[1];
    assert.equal(ratioOf(plain), 9 / 16);
    assert.equal(plain.ambient, null);

    const cropped = mount({ images: [short, ...HARBOUR], fit: 'cover' }).gallery.view().slides[1];
    assert.equal(ratioOf(cropped), 1.5);
    assert.equal(cropped.ambient, null);

    assert.equal(ratioOf(mount({ images: [{ ...TOUR, aspect: 'tall' }] }).gallery.view().slides[1]), 16 / 9);
    assert.equal(mount().gallery.view().slides[1].player, null);
});

test('with the full-screen view off an embedded player loads on the stage and unloads on stepping away', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { gallery } = mount({ images: [TOUR, ...HARBOUR], lightbox: false });

    assert.equal(gallery.view().playerShown, false);
    assert.equal(gallery.view().caption, 'Harbour tour');

    gallery.pointerDown(pointer(300));
    gallery.pointerUp(pointer(300));
    assert.equal(gallery.view().slides[1].shows, 'embed');
    assert.equal(gallery.view().playerShown, true);
    assert.equal(gallery.view().inlineVideo, false);
    assert.equal(gallery.view().showPlayBadge, false);

    gallery.step(1);
    gallery.sync();
    assert.equal(gallery.view().slides[1].shows, 'poster');

    t.mock.timers.tick(SLIDE_DURATION);
    gallery.step(-1);
    gallery.sync();
    t.mock.timers.tick(SLIDE_DURATION);
    assert.equal(gallery.view().index, 0);
    assert.equal(gallery.view().slides[1].shows, 'poster');
});

test('an embedded player without a poster stands as a dark frame without bars', () => {
    const { gallery } = mount({ images: [{ type: 'embed', src: 'https://player.harbour.test/embed/quay' }, ...HARBOUR] });

    assert.equal(gallery.view().slides[1].shows, 'poster');
    assert.equal(gallery.view().slides[1].ambient, null);
});

test('a stage that appears with the first pictures is measured then', () => {
    const watched = [];

    globalThis.ResizeObserver = class {
        observe(element) { watched.push(element); }
        disconnect() {}
    };

    const settings = { images: [], start: 0, aspect: '3 / 2', fit: 'contain', loop: true, lightbox: true, captions: true };
    const stage = { clientWidth: 600 };
    let rendered = null;
    const gallery = createGallery({ read: () => settings, emit() {}, elements: { stage: () => rendered, track: () => null }, afterRender: (callback) => callback() });

    gallery.mount();
    assert.deepEqual(watched, []);

    settings.images = HARBOUR;
    rendered = stage;
    gallery.sync();
    gallery.step(1);

    assert.deepEqual(watched, [stage]);
    assert.notEqual(gallery.view().trackStyle, undefined);

    gallery.destroy();
    delete globalThis.ResizeObserver;
});
