import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { knownSize, measureImage, paintEdge, ratioOf, storedSize, takeCopy } from './ambient.js';
import { listenForArrows } from './inlineKeys.js';
import { isEmbed, isImage, isPlayable, isVideo, stillOf } from './media.js';
import { MIN_DRAG, dominantAxis, speed } from './pointer.js';
import { markImageReady } from './preload.js';
import { createSlider, trackStyle } from './slider.js';
import { isReadable, requestSmallCopy, smallCopyOf } from './smallCopy.js';
import { playerSize, stageAmbient, stageFit, stagePlayer } from './stageFit.js';
import { createVideo } from './video.js';
import { createWheelSwipe } from './wheelSwipe.js';

/**
 * The behaviour of a stage of pictures with a strip below and a full-screen view behind it.
 *
 * `read` returns the current settings: `images`, `start`, `aspect`, `fit`, `loop`, `lightbox`
 * and `captions`. `emit` reports `change` with the position of a newly shown picture. `elements` returns the
 * rendered `root`, `stage` and `track`; the arrow keys step the gallery whose `root` holds the focus or the
 * pointer. `afterRender` runs a callback once the framework has drawn the state it was called in. The
 * `slider` and the `video` player it drives are its own.
 *
 * @param {{read: () => object, emit: (name: string, index: number) => void, elements?: {root?: () => HTMLElement|null, stage?: () => HTMLElement|null, track?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createGallery({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ width: 0, lightboxIndex: null, measured: {}, mounted: false, videoPlaying: false, embedPlaying: false });
    const reactions = createReactions();
    const video = createVideo();
    const slider = createSlider({
        count: () => read().images.length,
        loop: () => read().loop,
        width: () => store.get().width,
        start: read().start,
    });

    let resizeObserver = null;
    let watchedStage = null;
    let drag = null;
    let hovered = false;
    let stopArrows = null;
    const edges = new Map();
    const awaited = new Set();

    const stops = [
        store.subscribe(reactions.schedule),
        slider.store.subscribe(reactions.schedule),
        video.store.subscribe((state) => store.set({ videoPlaying: state.playing })),
    ];

    reactions.on(() => slider.store.get().index, (index) => emit('change', index));
    reactions.on(() => slider.store.get().target, stopPlayers);
    reactions.onSetting(() => read().images, () => {
        stopPlayers();
        slider.reset(0);
    });
    reactions.onSetting(() => read().images.length > 0, () => afterRender(watchStage));

    function current() {
        return read().images[slider.store.get().index];
    }

    function playsInline() {
        return isPlayable(current()) && !read().lightbox;
    }

    function stopPlayers() {
        video.pause();
        store.set({ embedPlaying: false });
    }

    function shown(position, image) {
        if (!image) {
            return null;
        }

        if (isEmbed(image)) {
            return position === 0 && playsInline() && store.get().embedPlaying ? 'embed' : 'poster';
        }

        if (position === 0 && playsInline() && isVideo(image)) {
            return 'video';
        }

        if (stillOf(image)) {
            return 'still';
        }

        return isVideo(image) ? 'frame' : 'blank';
    }

    function sizeOf(image) {
        const { measured, mounted } = store.get();

        // Until it is mounted, a gallery draws what the server drew, which knew no measure of its own.
        return measured[measureKey(image)] ?? (mounted ? knownSize(image) : storedSize(image));
    }

    function slide(position, image, ratio) {
        const { fit } = read();
        const size = !image ? null : isEmbed(image) ? playerSize(image) : sizeOf(image);

        return {
            position,
            image,
            shows: shown(position, image),
            fit: stageFit(fit, size, ratio),
            ambient: stageAmbient(fit, image, size, ratio),
            player: image ? stagePlayer(fit, image, ratio) : null,
        };
    }

    function view() {
        const settings = read();
        const state = store.get();
        const sliding = slider.store.get();
        const ratio = ratioOf(settings.aspect);
        const prevIndex = slider.prevIndex();
        const nextIndex = slider.nextIndex();
        const currentIsPlayable = isPlayable(current());
        const inline = currentIsPlayable && !settings.lightbox;
        const inlineVideo = inline && isVideo(current());
        const playerShown = inlineVideo || (inline && state.embedPlaying);

        return {
            index: sliding.index,
            target: sliding.target,
            animating: sliding.animating,
            prevIndex,
            nextIndex,
            lightboxIndex: state.lightboxIndex,
            slides: [
                slide(-1, prevIndex === null ? null : settings.images[prevIndex], ratio),
                slide(0, settings.images[sliding.index] ?? null, ratio),
                slide(1, nextIndex === null ? null : settings.images[nextIndex], ratio),
            ],
            caption: settings.captions ? settings.images[sliding.target]?.caption ?? '' : '',
            currentIsPlayable,
            inlineVideo,
            playerShown,
            videoPlaying: state.videoPlaying,
            showPlayBadge: currentIsPlayable && !sliding.animating && !(inline && (state.videoPlaying || state.embedPlaying)),
            // A stage rarely starts on a whole pixel, so a neighbour standing exactly beside it would bleed a hairline of itself into the edge.
            resting: sliding.offset === 0 && !sliding.animating,
            trackStyle: trackStyle(sliding),
        };
    }

    function stillLoaded(image, event) {
        if (isImage(image)) {
            markImageReady(image.src);
        }

        if (read().fit === 'ambient') {
            remember(stillOf(image), knownSize(image) ?? measureImage(stillOf(image), event.target));
            drawStill(image, event.target);
        }
    }

    function videoLoaded(image, event) {
        const { videoWidth: width, videoHeight: height } = event.target;

        if (read().fit === 'ambient' && width > 0 && height > 0) {
            remember(measureKey(image), { width, height });
        }
    }

    function frameLoaded(image, event) {
        if (read().fit === 'ambient' && !stillOf(image)) {
            drawEdges(image.src, event.target);
        }
    }

    // Drawing a large picture unpacks it once more and holds up the page meanwhile. So only a picture with bars is drawn, from a small copy; the page draws the full one itself only for the picture in sight.
    function drawStill(image, element) {
        const src = stillOf(image);

        if (!stageAmbient(read().fit, image, sizeOf(image), ratioOf(read().aspect))) {
            return;
        }

        if (smallCopyOf(src) || (image === current() && !isReadable(src))) {
            drawEdges(src, element);
        } else {
            requestSmallCopy(src, { urgent: true }).then(() => drawEdges(src, element));
        }
    }

    function drawEdges(src, media) {
        if (!takeCopy(src, media)) {
            return;
        }

        for (const [canvas, bar] of edges) {
            if (!canvas.isConnected) {
                edges.delete(canvas);
            } else if (bar.src === src) {
                bar.painted ||= paintEdge(canvas, src, bar.axis, bar.side);
            }
        }
    }

    // A poster stands in a player or on a video, so no picture on the stage reports that it has loaded.
    function awaitPoster(src) {
        if (awaited.has(src) || typeof Image === 'undefined') {
            return;
        }

        const poster = new Image();

        awaited.add(src);
        poster.onload = () => drawEdges(src, poster);
        poster.src = src;
    }

    function edge(canvas, image, axis, side) {
        if (!canvas || !image) {
            return;
        }

        const src = measureKey(image);
        const bar = edges.get(canvas);

        if (bar?.src === src && bar.axis === axis && bar.painted) {
            return;
        }

        const painted = paintEdge(canvas, src, axis, side);

        edges.set(canvas, { src, axis, side, painted });

        if (!painted && isPlayable(image) && stillOf(image)) {
            awaitPoster(src);
        } else if (!painted && !isPlayable(image)) {
            // A stage that changes its shape can give bars to a picture that had none when it loaded.
            const element = canvas.parentElement?.querySelector('img');

            if (element?.complete && element.naturalWidth > 0) {
                drawStill(image, element);
            }
        }
    }

    function measureKey(image) {
        return stillOf(image) ?? image.src;
    }

    function remember(src, size) {
        const known = store.get().measured[src];

        if (size && (known?.width !== size.width || known?.height !== size.height)) {
            store.set({ measured: { ...store.get().measured, [src]: size } });
        }
    }

    function watchStage() {
        const stage = elements.stage?.() ?? null;

        if (!store.get().mounted || stage === watchedStage) {
            return;
        }

        resizeObserver?.disconnect();
        resizeObserver = null;
        watchedStage = stage;
        store.set({ width: stage?.clientWidth ?? 0 });

        if (stage) {
            resizeObserver = new ResizeObserver(([entry]) => store.set({ width: entry.contentRect.width }));
            resizeObserver.observe(stage);
        }
    }

    // Markup from a server can hold media that finished loading before anyone listened for it.
    function takeLoadedMedia() {
        const slots = elements.track?.()?.children ?? [];

        view().slides.forEach(({ image, shows }, index) => {
            const element = slots[index]?.querySelector('img, video');

            if (!image || !element) {
                return;
            }

            if (shows === 'still' && element.complete && element.naturalWidth > 0) {
                stillLoaded(image, { target: element });
            }

            if (shows === 'frame' || shows === 'video') {
                videoLoaded(image, { target: element });
                frameLoaded(image, { target: element });
            }
        });
    }

    function mount() {
        store.set({ mounted: true });
        watchStage();
        takeLoadedMedia();
        stopArrows = listenForArrows({
            contains: (node) => Boolean(node && elements.root?.()?.contains(node)),
            hovered: () => hovered,
            step: (direction) => slider.step(direction),
        });
    }

    function pointerEnter(event) {
        hovered = event.pointerType !== 'touch';
    }

    function pointerLeave() {
        hovered = false;
    }

    function catchTrack() {
        return slider.interruptAt(elements.track());
    }

    function pointerDown(event) {
        if (event.button !== 0 || read().images.length === 0) {
            return;
        }

        const base = catchTrack();

        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, base, lastX: event.clientX, lastTime: performance.now(), velocity: 0, axis: base !== 0 ? 'x' : null };

        if (base !== 0) {
            elements.stage().setPointerCapture(event.pointerId);
        }
    }

    function pointerMove(event) {
        if (!drag || drag.id !== event.pointerId) {
            return;
        }

        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;

        if (!drag.axis && Math.hypot(dx, dy) > MIN_DRAG) {
            drag.axis = dominantAxis(dx, dy);

            if (drag.axis === 'x') {
                elements.stage().setPointerCapture(event.pointerId);
            }
        }

        if (drag.axis !== 'x') {
            return;
        }

        const now = performance.now();

        drag.velocity = speed(event.clientX - drag.lastX, now - drag.lastTime);
        drag.lastX = event.clientX;
        drag.lastTime = now;
        slider.drag(drag.base + dx);
    }

    function pointerUp(event) {
        if (!drag || drag.id !== event.pointerId) {
            return;
        }

        if (drag.axis === 'x') {
            slider.release(drag.base + event.clientX - drag.x, drag.velocity);
        } else if (!drag.axis && playsInline() && isEmbed(current())) {
            store.set({ embedPlaying: true });
        } else if (!drag.axis && playsInline()) {
            video.toggle();
        } else if (!drag.axis && read().lightbox) {
            openLightbox();
        }

        drag = null;
    }

    const wheel = createWheelSwipe({
        start: catchTrack,
        drag: (offset) => slider.drag(offset),
        release: (offset, velocity) => slider.release(offset, velocity),
        width: () => store.get().width,
    });

    function originOf(index = slider.store.get().index) {
        const stage = elements.stage?.();

        if (!stage) {
            return null;
        }

        const { left, top, width, height } = stage.getBoundingClientRect();

        return { left, top, width, height, fit: slide(0, read().images[index], ratioOf(read().aspect)).fit };
    }

    function openLightbox() {
        store.set({ lightboxIndex: slider.store.get().target });
    }

    function closeLightbox() {
        store.set({ lightboxIndex: null });
    }

    function lightboxChanged(index) {
        store.set({ lightboxIndex: index });

        if (index !== null) {
            slider.reset(index);
        }
    }

    function subscribe(listener) {
        const ends = [store.subscribe(listener), slider.store.subscribe(listener)];

        return () => ends.forEach((end) => end());
    }

    function destroy() {
        store.set({ mounted: false });
        edges.clear();
        stopArrows?.();
        resizeObserver?.disconnect();
        reactions.stop();
        stops.forEach((stop) => stop());
        slider.destroy();
        video.destroy();
    }

    return {
        view,
        subscribe,
        mount,
        destroy,
        observed: reactions.observed,
        sync: reactions.sync,
        video,
        step: slider.step,
        goTo: slider.goTo,
        stillLoaded,
        videoLoaded,
        frameLoaded,
        edge,
        pointerDown,
        pointerMove,
        pointerUp,
        pointerEnter,
        pointerLeave,
        wheel,
        originOf,
        openLightbox,
        closeLightbox,
        lightboxChanged,
    };
}
