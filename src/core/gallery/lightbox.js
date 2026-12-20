import { lockPageScroll, unlockPageScroll } from '../behaviour/scrollLock.js';
import { createReactions, setting } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { createDownloadMenu, downloadEntries } from './downloadMenu.js';
import { createIdleChrome } from './idleChrome.js';
import { keyAction, leftToSlider, trapFocus } from './lightboxKeys.js';
import { firstFrame, isEmbed, isImage, isPlayable, isVideo, playerFrame, playerRatio, stillOf } from './media.js';
import { UNCLIPPED, layoutRect, originMorph } from './originMorph.js';
import { MIN_DRAG, speed } from './pointer.js';
import { createPreview } from './preview.js';
import { SLIDE_DURATION, SLIDE_EASING, createSlider, slideTransition, trackStyle } from './slider.js';
import { createSlideshow } from './slideshow.js';
import { createVideo } from './video.js';
import { createWheelSwipe } from './wheelSwipe.js';
import { createZoom } from './zoom.js';

const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 0.7;
const DOUBLE_TAP_MS = 280;
const DOUBLE_TAP_REACH = 30;
const CLOSE_DURATION = 250;
const ZOOM_KEY_STEP = 1.5;
// Opening never waits for the network: a picture that is not there within a few frames fades in when it arrives.
const OPEN_PATIENCE = 50;
const RESTING_INTRO = { transform: '', clip: '', transition: '', opacity: 1 };

export function dismissProgress(y) {
    return Math.min(1, Math.abs(y) / (CLOSE_DISTANCE * 2.5));
}

export function restingTransform(zoom, dismissY) {
    return `translate3d(${zoom.x}px, ${zoom.y + dismissY}px, 0) scale(${zoom.scale * (1 - dismissProgress(dismissY) * 0.25)})`;
}

export function gestureKind(dx, dy, zoomed, closable) {
    if (zoomed) {
        return 'pan';
    }

    return Math.abs(dx) > Math.abs(dy) || !closable ? 'swipe' : 'dismiss';
}

export function dismisses(dy, velocityY) {
    return Math.abs(dy) > CLOSE_DISTANCE || Math.abs(velocityY) > CLOSE_VELOCITY;
}

export function isDoubleTap(now, point, last) {
    return now - last.time < DOUBLE_TAP_MS && Math.hypot(point.x - last.x, point.y - last.y) < DOUBLE_TAP_REACH;
}

export function mediaTransition(duration) {
    return `transform ${duration}ms ${SLIDE_EASING}, clip-path ${duration}ms ${SLIDE_EASING}, opacity ${duration}ms ease-out`;
}

function nextFrame(callback) {
    requestAnimationFrame(() => requestAnimationFrame(callback));
}

/**
 * The behaviour of the full-screen viewer: opening out of a place on the page and returning
 * into it, stepping, zoom and pan, the slideshow, video, downloads, the keyboard and full screen.
 *
 * `read` returns the current settings: `images`, `index`, `origin`, `loop`, `thumbnails`,
 * `reserveThumbnails`, `slideshowInterval`, `maxZoom`, `originRadius`, `downloadable`,
 * `autoplay`, `closable` and `immersive`. `emit(name, payload)` reports `update:index` and
 * `close`. `elements` returns the rendered `root`, `stage`, `track`, `downloadButton` and
 * `downloadMenu`; the shown picture or video is named through `bindMedia`.
 *
 * @param {{read: () => object, emit: (name: string, payload?: unknown) => void, elements?: Record<string, () => HTMLElement|null>, afterRender?: (callback: () => void) => void}} host
 */
export function createLightbox({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({
        isOpen: false,
        isVisible: false,
        stageWidth: 0,
        fullscreen: false,
        closing: false,
        intro: RESTING_INTRO,
        dismiss: { y: 0, animate: false },
        videoPlaying: false,
        videoWaiting: false,
        embedPlaying: false,
    });
    const reactions = createReactions();
    const timers = new Set();
    const pointers = new Map();
    let currentMedia = null;
    let previousFocus = null;
    let holdsPage = false;
    let gesture = null;
    let lastTap = { time: 0, x: 0, y: 0 };

    const slider = createSlider({
        count: () => read().images.length,
        loop: () => read().loop,
        width: () => store.get().stageWidth,
    });
    const video = createVideo({ onEnded: videoEnded });
    const zoom = createZoom({
        media: () => currentMedia,
        stage: () => elements.stage?.() ?? null,
        maxZoom: () => read().maxZoom,
        locked: currentIsPlayable,
    });
    const slideshow = createSlideshow({
        advance: () => slider.step(1),
        interval: () => read().slideshowInterval,
        waits: targetIsVideo,
    });
    const downloadMenu = createDownloadMenu({
        entries: () => downloadEntries(current(), read().downloadable),
        elements: { button: elements.downloadButton, menu: elements.downloadMenu },
    });
    const preview = createPreview({
        current,
        media: () => currentMedia,
        busy: () => Boolean(store.get().intro.transform),
        afterRender,
    });
    const chrome = createIdleChrome({
        hidesWhenIdle,
        mayHide: () => read().immersive || (store.get().videoPlaying && currentIsVideo()),
        inUse: () => Boolean(elements.root?.()?.querySelector('.cape-gallery-pill:hover, .cape-gallery-pill :focus-visible')),
    });
    const parts = [store, slider.store, zoom.store, slideshow.store, downloadMenu.store, preview.store, chrome.store];
    const stops = [
        ...parts.map((part) => part.subscribe(reactions.schedule)),
        video.store.subscribe((state) => store.set({ videoPlaying: state.playing, videoWaiting: state.waiting })),
    ];

    reactions.on(() => slider.store.get().index, () => downloadMenu.close());
    reactions.on([() => store.get().isOpen, setting(current), setting(() => current()?.src), setting(() => (isImage(current()) ? current()?.preview : undefined))], ([open, , src, shown]) => preview.shownChanged(open, src, shown));
    reactions.onSetting([() => read().index, () => read().images], indexChanged);
    reactions.on(() => slider.store.get().index, arrived);
    reactions.on(() => slider.store.get().target, (target) => {
        if (target !== slider.store.get().index) {
            video.pause();
            store.set({ embedPlaying: false });
        }
    });
    reactions.on(() => store.get().videoPlaying, (isPlaying) => {
        if (isPlaying) {
            chrome.wake();
        } else {
            chrome.show();

            if (read().immersive) {
                chrome.wake();
            }
        }
    });

    function later(callback, delay) {
        const timer = setTimeout(() => {
            timers.delete(timer);
            callback();
        }, delay);

        timers.add(timer);
    }

    function rendered() {
        return new Promise((resolve) => afterRender(resolve));
    }

    function current() {
        return read().images[slider.store.get().index] ?? null;
    }

    function currentIsVideo() {
        return isVideo(current());
    }

    function currentIsPlayable() {
        return isPlayable(current());
    }

    function targetIsVideo() {
        return isVideo(read().images[slider.store.get().target]);
    }

    function hidesWhenIdle() {
        return read().immersive || store.get().videoPlaying;
    }

    function setIntro(patch) {
        store.set({ intro: { ...store.get().intro, ...patch } });
    }

    function setDismiss(patch) {
        store.set({ dismiss: { ...store.get().dismiss, ...patch } });
    }

    function resting() {
        return restingTransform(zoom.store.get(), store.get().dismiss.y);
    }

    function currentStyle() {
        const { intro, dismiss } = store.get();

        if (intro.transform) {
            return { transform: intro.transform, clipPath: intro.clip || undefined, transition: intro.transition, opacity: intro.opacity };
        }

        return {
            transform: resting(),
            transition: zoom.store.get().animate || dismiss.animate ? slideTransition(true) : intro.transition,
            cursor: currentIsPlayable() ? (chrome.store.get().hidden ? 'none' : 'pointer') : zoom.zoomed() ? 'grab' : 'zoom-in',
        };
    }

    function slideOf(position, image) {
        if (!image) {
            return { position, image: null, kind: null, source: null };
        }

        if (isEmbed(image)) {
            // The player waits until the picture has grown into place and leaves before it shrinks back, so it never plays inside a moving frame.
            const { embedPlaying, isVisible, intro } = store.get();
            const playing = position === 0 && embedPlaying && isVisible && !intro.transform;

            return { position, image, kind: playing ? 'embed' : 'poster', source: playing ? image.src : stillOf(image), frame: playerFrame(playerRatio(image)) };
        }

        if (position === 0) {
            return isVideo(image) ? { position, image, kind: 'video', source: image.src } : { position, image, kind: 'image', source: preview.shownSource(image) };
        }

        if (stillOf(image)) {
            return { position, image, kind: 'still', source: isVideo(image) ? stillOf(image) : preview.shownSource(image) };
        }

        return { position, image, kind: 'frame', source: firstFrame(image.src) };
    }

    function view() {
        const settings = read();
        const state = store.get();
        const sliding = slider.store.get();

        if (!state.isOpen) {
            return { isOpen: false, slides: [], downloads: [] };
        }

        const image = current();
        const onVideo = isVideo(image);
        const onEmbed = isEmbed(image);
        const ready = state.isVisible && !state.closing && state.dismiss.y === 0 && !state.intro.transform;
        const prevIndex = slider.prevIndex();
        const nextIndex = slider.nextIndex();
        const zoomed = zoom.zoomed();
        const chromeHidden = chrome.store.get().hidden;
        const chromeVisible = state.isVisible && !chromeHidden && state.dismiss.y === 0;
        const showThumbnails = settings.thumbnails && settings.images.length > 1;
        const style = currentStyle();

        return {
            isOpen: true,
            isVisible: state.isVisible,
            fullscreen: state.fullscreen,
            canFullscreen: typeof document !== 'undefined' && document.fullscreenEnabled,
            target: sliding.target,
            prevIndex,
            nextIndex,
            current: image,
            currentIsVideo: onVideo,
            currentIsPlayable: onVideo || onEmbed,
            slides: [
                slideOf(-1, prevIndex === null ? null : settings.images[prevIndex]),
                slideOf(0, image),
                slideOf(1, nextIndex === null ? null : settings.images[nextIndex]),
            ],
            trackStyle: trackStyle(sliding),
            currentStyle: style,
            mediaStyle: preview.styled(style),
            backdropStyle: {
                opacity: state.isVisible ? 1 - dismissProgress(state.dismiss.y) * 0.85 : 0,
                transition: `opacity ${state.closing ? CLOSE_DURATION : SLIDE_DURATION}ms ease-out`,
            },
            neighbourStyle: { opacity: state.isVisible ? 0.9 : 0 },
            zoomed,
            zoomsToActualSize: zoom.store.get().toActualSize,
            chromeHidden,
            chromeVisible,
            arrowsVisible: chromeVisible && !zoomed,
            videoPlaying: state.videoPlaying,
            showPlayButton: ready && (onVideo ? !state.videoPlaying : onEmbed && !state.embedPlaying),
            showSpinner: state.videoWaiting && state.videoPlaying,
            showThumbnails,
            thumbnailSpace: showThumbnails || (settings.thumbnails && settings.reserveThumbnails),
            slideshowPlaying: slideshow.store.get().playing,
            slideshowKey: slideshow.store.get().key,
            showProgress: slideshow.store.get().playing && !targetIsVideo(),
            downloads: downloadMenu.entries(),
            downloadMenuOpen: downloadMenu.store.get().open,
            downloading: downloadMenu.store.get().downloading,
        };
    }

    // ----- Opening and closing -----

    function measure() {
        store.set({ stageWidth: elements.stage?.()?.clientWidth ?? window.innerWidth });
    }

    function fromOrigin(image) {
        const rect = read().origin?.(slider.store.get().index);
        const target = image ? layoutRect(image) : null;

        return originMorph(rect, target, read().originRadius);
    }

    async function animateIn() {
        await rendered();
        measure();
        preview.fit();
        await rendered();

        const image = currentMedia;
        const isVideoElement = image?.tagName === 'VIDEO';
        const loads = isVideoElement || image?.tagName === 'IMG';

        if (loads && !(isVideoElement ? image.readyState >= 1 : image.complete)) {
            await new Promise((resolve) => {
                image.addEventListener(isVideoElement ? 'loadedmetadata' : 'load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, OPEN_PATIENCE);
            });
        }

        const start = fromOrigin(image);

        setIntro({
            transition: 'none',
            transform: start?.transform ?? 'translate3d(0, 12px, 0) scale(0.96)',
            clip: start?.clip ?? '',
            opacity: start ? 1 : 0,
        });

        nextFrame(() => {
            store.set({ isVisible: true });
            setIntro({
                transition: mediaTransition(SLIDE_DURATION),
                transform: 'translate3d(0, 0, 0) scale(1)',
                clip: start ? UNCLIPPED : '',
                opacity: 1,
            });
            later(() => setIntro({ transform: '', clip: '', transition: '' }), SLIDE_DURATION);
        });
    }

    function holdPage() {
        if (!holdsPage) {
            holdsPage = true;
            lockPageScroll();
        }
    }

    function releasePage() {
        if (holdsPage) {
            holdsPage = false;
            unlockPageScroll();
        }
    }

    function open(index) {
        previousFocus = document.activeElement;
        holdPage();
        slider.reset(index);
        zoom.reset(false);
        setDismiss({ y: 0 });
        store.set({ embedPlaying: false });
        chrome.store.set({ hidden: false });
        read().immersive && chrome.wake();
        store.set({ isOpen: true });
        window.addEventListener('keydown', keydown, true);
        window.addEventListener('resize', resize);
        animateIn().then(() => elements.root?.()?.focus({ preventScroll: true }));
        arriveAt(slider.store.get().index);
    }

    function arriveAt(index) {
        const item = read().images[index];

        if (isVideo(item) && (read().autoplay || slideshow.store.get().playing)) {
            video.queuePlay(item.src);
        }

        store.set({ embedPlaying: isEmbed(item) && read().autoplay && !slideshow.store.get().playing });
    }

    function close() {
        if (!store.get().isOpen || store.get().closing) {
            return;
        }

        if (slider.store.get().animating) {
            slider.reset(slider.store.get().target);
            afterRender(close);

            return;
        }

        slideshow.stop();
        video.pause();
        chrome.rest();
        downloadMenu.close();
        store.set({ closing: true, embedPlaying: false });
        const end = currentMedia ? fromOrigin(currentMedia) : null;

        setIntro({ transition: 'none', transform: resting(), clip: end ? UNCLIPPED : '', opacity: 1 });

        nextFrame(() => {
            const { x, y } = zoom.store.get();

            store.set({ isVisible: false });
            setIntro({
                transition: mediaTransition(CLOSE_DURATION),
                transform: end?.transform ?? `translate3d(${x}px, ${y + store.get().dismiss.y + 16}px, 0) scale(0.96)`,
                clip: end?.clip ?? '',
                opacity: end ? 1 : 0,
            });
        });

        // Not held in `timers`: a viewer removed while it closes still hands back the page and the focus.
        setTimeout(closed, CLOSE_DURATION + 40);
    }

    function closed() {
        const { fullscreen } = store.get();

        store.set({ isOpen: false, closing: false, intro: RESTING_INTRO });
        setDismiss({ y: 0 });
        releasePage();
        window.removeEventListener('keydown', keydown, true);
        window.removeEventListener('resize', resize);

        if (fullscreen) {
            document.exitFullscreen?.();
        }

        previousFocus?.focus?.({ preventScroll: true });
        emit('update:index', null);
        emit('close');
    }

    function indexChanged([index, images], [, previousImages]) {
        if (index === null || index === undefined) {
            close();
        } else if (!store.get().isOpen) {
            open(index);
        } else if (images !== previousImages) {
            slider.reset(index);
        } else if (index !== slider.store.get().index) {
            slider.goTo(index);
        }
    }

    function arrived(index) {
        zoom.reset(false);

        if (store.get().isOpen && index !== read().index) {
            emit('update:index', index);
        }

        if (store.get().isOpen) {
            arriveAt(index);
        }

        preload(index);
    }

    function preload(index) {
        for (const delta of [-1, 1]) {
            const still = stillOf(read().images[slider.wrap(index + delta)]);

            if (still) {
                new Image().src = still;
            }
        }
    }

    function resize() {
        measure();
        zoom.reset(false);
        preview.fit();
        zoom.measureActualSize();
    }

    // ----- Zoom and pan -----

    function toggleZoom(clientX, clientY) {
        slideshow.stop();
        zoom.toggle(clientX, clientY);
    }

    function toggleActualSize() {
        slideshow.stop();
        zoom.toggleActualSize();
    }

    function catchTrack() {
        return slider.interruptAt(elements.track());
    }

    const wheelSwipe = createWheelSwipe({
        start: () => {
            slideshow.stop();

            return catchTrack();
        },
        drag: (offset) => slider.drag(offset),
        release: (offset, velocity) => slider.release(offset, velocity),
        width: () => store.get().stageWidth,
    });

    function wheel(event) {
        // Until a gesture has shown its direction it must not zoom, or every sideways swipe starts with a twitch.
        if (!zoom.zoomed() && wheelSwipe(event) !== 'y') {
            event.preventDefault();

            return;
        }

        event.preventDefault();
        slideshow.stop();
        zoom.wheel(event);
    }

    // ----- Pointer gestures -----

    function pointerDown(event) {
        if (event.button !== 0 || store.get().intro.transform || store.get().closing) {
            return;
        }

        elements.stage().setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        slideshow.stop();

        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];

            gesture = currentIsPlayable() ? null : { type: 'pinch', ...zoom.startPinch(a, b) };
            slider.release(0, 0);

            return;
        }

        const base = zoom.zoomed() ? 0 : catchTrack();
        const { x, y } = zoom.store.get();

        gesture = {
            type: base !== 0 ? 'swipe' : 'pending',
            base,
            startX: event.clientX,
            startY: event.clientY,
            time: performance.now(),
            x,
            y,
            lastX: event.clientX,
            lastY: event.clientY,
            lastTime: performance.now(),
            velocityX: 0,
            velocityY: 0,
            onImage: event.target === currentMedia,
            pointerType: event.pointerType,
        };
    }

    function pointerMove(event) {
        if (!pointers.has(event.pointerId) || !gesture) {
            return;
        }

        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

        if (gesture.type === 'pinch' && pointers.size === 2) {
            const [a, b] = [...pointers.values()];

            zoom.pinch(gesture, a, b);

            return;
        }

        const now = performance.now();
        const elapsed = now - gesture.lastTime;

        gesture.velocityX = speed(event.clientX - gesture.lastX, elapsed);
        gesture.velocityY = speed(event.clientY - gesture.lastY, elapsed);
        gesture.lastX = event.clientX;
        gesture.lastY = event.clientY;
        gesture.lastTime = now;

        const dx = event.clientX - gesture.startX;
        const dy = event.clientY - gesture.startY;

        if (gesture.type === 'pending') {
            if (Math.hypot(dx, dy) < MIN_DRAG) {
                return;
            }

            gesture.type = gestureKind(dx, dy, zoom.zoomed(), read().closable);
        }

        if (gesture.type === 'pan') {
            zoom.pan(gesture.x + dx, gesture.y + dy);
        } else if (gesture.type === 'swipe') {
            slider.drag(gesture.base + dx);
        } else if (gesture.type === 'dismiss') {
            setDismiss({ animate: false, y: dy });
        }
    }

    function pointerUp(event) {
        if (!pointers.has(event.pointerId)) {
            return;
        }

        pointers.delete(event.pointerId);

        if (!gesture) {
            return;
        }

        if (gesture.type === 'pinch') {
            if (pointers.size === 0) {
                zoom.endPinch(gesture);
                gesture = null;
            }

            return;
        }

        const dx = event.clientX - gesture.startX;
        const dy = event.clientY - gesture.startY;

        if (gesture.type === 'pending') {
            tapped(event, gesture);
        } else if (gesture.type === 'pan') {
            zoom.fling(gesture.velocityX, gesture.velocityY);
        } else if (gesture.type === 'swipe') {
            slider.release(gesture.base + dx, gesture.velocityX);
        } else if (gesture.type === 'dismiss') {
            if (dismisses(dy, gesture.velocityY)) {
                close();
            } else {
                setDismiss({ animate: true, y: 0 });
            }
        }

        gesture = null;
    }

    function tapped(event, tap) {
        const now = performance.now();
        const isDouble = isDoubleTap(now, { x: event.clientX, y: event.clientY }, lastTap);

        lastTap = { time: isDouble ? 0 : now, x: event.clientX, y: event.clientY };

        if (tap.pointerType === 'mouse') {
            if (tap.onImage && isEmbed(current())) {
                play();
            } else if (tap.onImage && currentIsVideo()) {
                video.toggle();
            } else if (tap.onImage) {
                toggleZoom(event.clientX, event.clientY);
            } else if (read().closable) {
                close();
            }

            return;
        }

        if (isDouble) {
            toggleZoom(event.clientX, event.clientY);

            return;
        }

        later(() => {
            if (lastTap.time === now) {
                chrome.toggle();
            }
        }, DOUBLE_TAP_MS);
    }

    // ----- Video and embedded players -----

    function play() {
        if (isEmbed(current())) {
            slideshow.stop();
            store.set({ embedPlaying: true });
        } else {
            video.play();
        }
    }

    function rootPointerMove(event) {
        if (event.pointerType === 'mouse' && hidesWhenIdle()) {
            chrome.wake();
        }
    }

    function videoEnded() {
        if (slideshow.store.get().playing) {
            slideshow.advanceNow();
        }
    }

    function bindMedia(element) {
        currentMedia = element;
        zoom.measureActualSize();
        video.bind(element?.tagName === 'VIDEO' ? element : null);
    }

    // ----- Navigation, slideshow, fullscreen -----

    function previous() {
        slideshow.stop();
        slider.step(-1);
    }

    function next() {
        slideshow.stop();
        slider.step(1);
    }

    function selectThumbnail(position) {
        slideshow.stop();
        slider.goTo(position);
    }

    function toggleSlideshow() {
        if (slideshow.store.get().playing) {
            slideshow.stop();

            return;
        }

        slideshow.start();

        if (currentIsVideo() && !store.get().videoPlaying) {
            video.play();
        }
    }

    function rootNode() {
        return elements.root?.()?.getRootNode() ?? document;
    }

    async function toggleFullscreen() {
        if (store.get().fullscreen) {
            await document.exitFullscreen?.();
        } else {
            await elements.root?.()?.requestFullscreen?.();
        }
    }

    function fullscreenChanged() {
        const root = elements.root?.();

        store.set({ fullscreen: !!root && rootNode().fullscreenElement === root });
        afterRender(measure);
    }

    function escape() {
        if (downloadMenu.store.get().open) {
            downloadMenu.close();
        } else if (zoom.zoomed()) {
            zoom.reset();
        } else if (read().closable) {
            close();
        }
    }

    const keyActions = {
        previous,
        next,
        escape,
        zoomIn: () => zoom.zoomTo(zoom.store.get().scale * ZOOM_KEY_STEP),
        zoomOut: () => zoom.zoomTo(zoom.store.get().scale / ZOOM_KEY_STEP),
        toggleSlideshow,
        toggleVideo: () => video.toggle(),
        toggleMute: () => video.toggleMute(),
        frameBack: () => video.stepFrame(-1),
        frameForward: () => video.stepFrame(1),
    };

    function keydown(event) {
        if (event.key === 'Tab') {
            event.stopPropagation();
            trapFocus(event, elements.root?.(), rootNode().activeElement);

            return;
        }

        const action = keyActions[keyAction(event, currentIsVideo())];

        if (action && !leftToSlider(event)) {
            event.preventDefault();
            event.stopPropagation();
            action();
        }
    }

    function mount() {
        document.addEventListener('fullscreenchange', fullscreenChanged);

        if (read().index !== null && read().index !== undefined && !store.get().isOpen) {
            open(read().index);
        }
    }

    function subscribe(listener) {
        const ends = parts.map((part) => part.subscribe(listener));

        return () => ends.forEach((end) => end());
    }

    function destroy() {
        slideshow.stop();
        chrome.rest();
        timers.forEach((timer) => clearTimeout(timer));
        timers.clear();
        reactions.stop();
        stops.forEach((stop) => stop());
        downloadMenu.destroy();
        preview.destroy();
        slider.destroy();
        video.destroy();

        if (typeof window !== 'undefined') {
            document.removeEventListener('fullscreenchange', fullscreenChanged);
            window.removeEventListener('keydown', keydown, true);
            window.removeEventListener('resize', resize);
        }

        releasePage();
    }

    return {
        view,
        subscribe,
        mount,
        destroy,
        observed: reactions.observed,
        sync: reactions.sync,
        video,
        close,
        bindMedia,
        measureActualSize: zoom.measureActualSize,
        pointerDown,
        pointerMove,
        pointerUp,
        wheel,
        rootPointerMove,
        previous,
        next,
        selectThumbnail,
        toggleActualSize,
        toggleSlideshow,
        toggleFullscreen,
        pressDownload: downloadMenu.press,
        download: downloadMenu.pick,
        playVideo: play,
    };
}
