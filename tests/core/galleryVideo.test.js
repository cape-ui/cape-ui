import assert from 'node:assert/strict';
import { test } from 'node:test';
import { averageFrame, bufferedEnd, clampSeek, clampVolume, createVideo, frameTime, resumesAt, shortestFrame } from '../../src/core/gallery/video.js';

function tideFilm(overrides = {}) {
    const calls = [];
    const film = {
        paused: true,
        duration: 90,
        currentTime: 0,
        readyState: 1,
        volume: 1,
        muted: false,
        buffered: { length: 0 },
        getAttribute: () => 'films/spring-tide.mp4',
        play() {
            calls.push('play');
            film.paused = false;

            return Promise.resolve();
        },
        pause() {
            calls.push('pause');
            film.paused = true;
        },
        ...overrides,
    };

    return { film, calls };
}

function ranges(...spans) {
    return { length: spans.length, start: (at) => spans[at][0], end: (at) => spans[at][1] };
}

test('a seek stays inside the film', () => {
    assert.equal(clampSeek(-4, 90), 0);
    assert.equal(clampSeek(120, 90), 90);
    assert.equal(clampSeek(12.5, 90), 12.5);
});

test('a frame step lands in the middle of the neighbouring frame', () => {
    const length = 1 / 25;

    assert.ok(Math.abs(frameTime(0.4, length, 1) - 0.46) < 1e-9);
    assert.ok(Math.abs(frameTime(0.4, length, -1) - 0.38) < 1e-9);
});

test('the volume stays between silent and full', () => {
    assert.equal(clampVolume(1.4), 1);
    assert.equal(clampVolume(-0.2), 0);
});

test('the loaded part is the range around the current time', () => {
    assert.equal(bufferedEnd(ranges([0, 10], [20, 42]), 25), 42);
    assert.equal(bufferedEnd(ranges([0, 10]), 15), 0);
});

test('the frame length is the shortest gap seen', () => {
    assert.equal(shortestFrame(1 / 30, 0, 0.04), 0.04);
    assert.equal(shortestFrame(0.04, 3, 0.08), 0.04);
    assert.equal(shortestFrame(0.04, 3, 0.02), 0.02);
});

test('the frame length counts the frames a slow screen skipped', () => {
    const length = averageFrame({ time: 1, frames: 30 }, { time: 1 + 4 / 30, frames: 34 });

    assert.ok(Math.abs(length - 1 / 30) < 1e-9);
    assert.equal(averageFrame({ time: 1, frames: 30 }, { time: 1.1, frames: 30 }), null);
    assert.equal(averageFrame({ time: 1, frames: 30 }, { time: 0.5, frames: 40 }), null);
});

test('a film resumes only when more than its last second is left', () => {
    assert.equal(resumesAt(40, 90), true);
    assert.equal(resumesAt(89.5, 90), false);
    assert.equal(resumesAt(undefined, 90), false);
});

test('toggling plays a paused film and pauses a running one', () => {
    const { film, calls } = tideFilm();
    const video = createVideo();

    video.bind(film);
    video.toggle();
    video.toggle();

    assert.deepEqual(calls, ['play', 'pause']);
});

test('the store follows the events of the element', () => {
    const { film } = tideFilm({ currentTime: 12 });
    const video = createVideo();

    video.listeners.loadedmetadata({ target: film });
    video.listeners.play();
    video.listeners.timeupdate({ target: film });
    assert.deepEqual(video.store.get(), { playing: true, waiting: false, time: 12, duration: 90, buffered: 0, volume: 1, muted: false });

    video.listeners.loadstart();
    assert.deepEqual(video.store.get(), { playing: false, waiting: false, time: 0, duration: 0, buffered: 0, volume: 1, muted: false });
});

test('a film left midway resumes there, one that ran out starts over', () => {
    let ended = 0;
    const { film } = tideFilm({ currentTime: 31 });
    const video = createVideo({ onEnded: () => ended++ });

    video.listeners.timeupdate({ target: film });
    film.currentTime = 0;
    video.listeners.loadedmetadata({ target: film });
    assert.equal(film.currentTime, 31);

    video.listeners.ended({ target: film });
    film.currentTime = 0;
    video.listeners.loadedmetadata({ target: film });
    assert.equal(film.currentTime, 0);
    assert.equal(ended, 1);
});

test('a film asked to play before it has loaded starts with its metadata', () => {
    const { film, calls } = tideFilm({ readyState: 0 });
    const video = createVideo();

    video.bind(film);
    video.queuePlay('films/spring-tide.mp4');
    assert.deepEqual(calls, []);

    video.listeners.loadedmetadata({ target: film });
    assert.deepEqual(calls, ['play']);
});

test('muting keeps the volume to return to, and silence counts as muted', () => {
    const { film } = tideFilm();
    const video = createVideo();

    video.bind(film);
    video.setVolume(0.6);
    video.toggleMute();
    assert.deepEqual([video.store.get().muted, video.store.get().volume, film.muted], [true, 0.6, true]);

    video.toggleMute();
    assert.deepEqual([video.store.get().muted, film.volume, film.muted], [false, 0.6, false]);

    video.setVolume(0);
    assert.equal(video.store.get().muted, true);
    video.toggleMute();
    assert.equal(video.store.get().volume, 1);
});

test('a frame step pauses first and seeks inside the film', () => {
    const { film, calls } = tideFilm({ currentTime: 1, paused: false });
    const video = createVideo();

    video.bind(film);
    video.stepFrame(1);

    assert.deepEqual(calls, ['pause']);
    assert.ok(Math.abs(film.currentTime - 31.5 / 30) < 1e-9);
    assert.equal(video.store.get().time, film.currentTime);
});
