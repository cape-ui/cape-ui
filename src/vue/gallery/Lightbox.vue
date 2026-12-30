<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import { useVideo } from './composables/useVideo.js';
import { GALLERY_LABELS, format, itemLabel } from '../../core/gallery/labels.js';
import { createLightbox } from '../../core/gallery/lightbox.js';
import { EMBED_ALLOW, isVideo } from '../../core/gallery/media.js';
import IconButton from '../actions/IconButton.vue';
import { useController } from '../composables/useController.js';
import { provideTeleportTarget } from '../context/teleportTarget.js';
import Thumbnails from './Thumbnails.vue';
import VideoControls from './VideoControls.vue';

const props = defineProps({
    /** The pictures and videos. Each item: `{ src, thumb?, preview?, caption?, alt?, filename?, downloads?, type?, poster? }`; only `src` is required. A player of another site is `{ type: 'embed', src, poster, aspect? }` with the player's address as `src` and its shape as `aspect`, `16 / 9` unless given. */
    images: { type: Array, required: true },
    /** The position of the open picture in `images`, counted from 0; `null` while closed. Set it to open the lightbox. */
    index: { type: Number, default: null },
    /** A function `(index) => DOMRect` giving the place of that picture on the page. The picture then grows out of it and returns into it. It is taken to fill that place; where it stands whole with room beside it, return `{ left, top, width, height, fit: 'contain' }`. */
    origin: { type: Function, default: null },
    /** After the last picture comes the first again, and the other way round. */
    loop: { type: Boolean, default: true },
    /** Shows the strip of small pictures along the bottom. It only appears with more than one picture. */
    thumbnails: { type: Boolean, default: true },
    /** Keeps the room of the strip free while there is only one picture, so the picture stays put when more arrive. */
    reserveThumbnails: { type: Boolean, default: false },
    /** How long the slideshow stays on one picture, in milliseconds. */
    slideshowInterval: { type: Number, default: 4000 },
    /** The largest zoom factor. A picture can always be zoomed to its actual size, even beyond this. */
    maxZoom: { type: Number, default: 4 },
    /** The corner radius in pixels of the picture `origin` points at, so the shape matches on the way out and back. */
    originRadius: { type: Number, default: 12 },
    /** Shows the download button in the toolbar. */
    downloadable: { type: Boolean, default: true },
    /** A video or an embedded player starts playing as soon as it comes to the front. */
    autoplay: { type: Boolean, default: true },
    /** Your wording for buttons and screen readers, by the keys of `GALLERY_LABELS`; what you leave out stays English. */
    labels: { type: Object, default: () => ({}) },
    /** Where the lightbox is placed in the page: a selector or an element, or `false` to stay where it is written. */
    teleport: { type: [String, Object, Boolean], default: 'body' },
    /** `false` removes the close button and ignores Escape and the drag-down gesture, for a viewer that is the page itself. */
    closable: { type: Boolean, default: true },
    /** The controls fade out while nothing moves and return on movement, as they always do over a playing video. */
    immersive: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The new value of `index` on every step, `null` once it has closed. */
    'update:index',
    /** The lightbox has finished closing, right after `index` became `null`. */
    'close',
]);

const text = computed(() => ({ ...GALLERY_LABELS, ...props.labels }));

// One function for good: a new one with every render would draw the whole strip again for each move of a swipe.
function thumbnailLabel(position) {
    return itemLabel(text.value, props.images[position], position);
}

const root = ref(null);
provideTeleportTarget(computed(() => (props.teleport === 'body' ? 'body' : root.value)));
const stage = ref(null);
const track = ref(null);
const downloadButton = ref(null);
const downloadMenu = ref(null);

const { controller, view } = useController(createLightbox, {
    read: () => props,
    emit,
    elements: {
        root: () => root.value,
        stage: () => stage.value,
        track: () => track.value,
        downloadButton: () => downloadButton.value,
        downloadMenu: () => downloadMenu.value,
    },
});

const video = useVideo(controller.video);

const chromeClass = computed(() => (view.value.chromeVisible ? 'opacity-100 transition-opacity duration-200' : 'opacity-0 transition-opacity duration-150 [&_*]:pointer-events-none!'));

function slidePadding(item) {
    if (props.immersive) {
        return 'p-3 sm:p-6';
    }

    if (item && isVideo(item)) {
        return `px-3 pt-16 sm:px-20 sm:pt-20 ${view.value.thumbnailSpace ? 'pb-46 sm:pb-50' : 'pb-30'}`;
    }

    return `px-3 pt-16 sm:px-20 sm:pt-20 ${view.value.thumbnailSpace ? 'pb-32 sm:pb-36' : 'pb-16'}`;
}

function arrowClass(neighbour) {
    return view.value.arrowsVisible && neighbour !== null ? 'opacity-100' : 'pointer-events-none opacity-0';
}

defineExpose({ close: controller.close });
</script>

<template>
    <Teleport :to="teleport || 'body'" :disabled="teleport === false">
        <div
            v-if="view.isOpen"
            ref="root"
            class="cape-gallery-lightbox fixed inset-0 z-[70] overflow-hidden text-white outline-none select-none"
            :class="view.chromeHidden && view.videoPlaying ? 'cursor-none' : ''"
            role="dialog"
            tabindex="-1"
            aria-modal="true"
            :aria-label="text.dialog"
            @pointermove="controller.rootPointerMove"
        >
            <div
                class="absolute inset-0 bg-neutral-950 ease-out"
                :style="view.backdropStyle"
            />

            <div
                ref="stage"
                class="absolute inset-0 touch-none overflow-hidden"
                @pointerdown="controller.pointerDown"
                @pointermove="controller.pointerMove"
                @pointerup="controller.pointerUp"
                @pointercancel="controller.pointerUp"
                @wheel="controller.wheel"
            >
                <div ref="track" class="absolute inset-0" :style="view.trackStyle">
                    <div
                        v-for="slide in view.slides"
                        :key="slide.position"
                        class="absolute inset-0 flex items-center justify-center [container-type:size]"
                        :class="[slidePadding(slide.image), slide.position === 0 ? 'z-10' : '']"
                        :style="{ transform: `translate3d(${slide.position * 100}%, 0, 0)` }"
                    >
                        <video
                            v-if="slide.kind === 'video'"
                            :ref="controller.bindMedia"
                            :key="slide.image.src"
                            :src="slide.source"
                            :poster="slide.image.poster"
                            :aria-label="slide.image.alt ?? slide.image.caption ?? undefined"
                            preload="metadata"
                            playsinline
                            class="cape-gallery-image cape-gallery-video max-h-full max-w-full rounded-lg bg-black object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)] will-change-transform"
                            :style="view.currentStyle"
                            v-on="video.listeners"
                        />
                        <img
                            v-else-if="slide.kind === 'image'"
                            :ref="controller.bindMedia"
                            :key="slide.image.src"
                            :src="slide.source"
                            :alt="slide.image.alt ?? slide.image.caption ?? ''"
                            draggable="false"
                            class="cape-gallery-image max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)] will-change-transform"
                            :style="view.mediaStyle"
                            @load="controller.measureActualSize"
                        />
                        <img
                            v-else-if="slide.kind === 'still'"
                            :key="slide.image.src"
                            :src="slide.source"
                            alt=""
                            draggable="false"
                            class="max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)]"
                            :style="view.neighbourStyle"
                        />
                        <div
                            v-else-if="slide.kind === 'poster' || slide.kind === 'embed'"
                            :ref="slide.position === 0 ? controller.bindMedia : undefined"
                            :key="slide.image.src"
                            class="cape-gallery-embed-frame relative overflow-hidden rounded-lg bg-black shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)]"
                            :class="slide.position === 0 ? 'cape-gallery-image will-change-transform' : ''"
                            :style="[slide.frame, slide.position === 0 ? view.currentStyle : view.neighbourStyle]"
                        >
                            <iframe
                                v-if="slide.kind === 'embed'"
                                :src="slide.source"
                                :title="slide.image.alt ?? slide.image.caption ?? itemLabel(text, slide.image, view.target)"
                                :allow="EMBED_ALLOW"
                                allowfullscreen
                                referrerpolicy="strict-origin-when-cross-origin"
                                class="cape-gallery-embed size-full border-0"
                            />
                            <img
                                v-else-if="slide.source"
                                :src="slide.source"
                                :alt="slide.position === 0 ? (slide.image.alt ?? slide.image.caption ?? '') : ''"
                                draggable="false"
                                class="pointer-events-none size-full object-cover"
                            />
                        </div>
                        <video
                            v-else-if="slide.kind === 'frame'"
                            :key="slide.image.src"
                            :src="slide.source"
                            preload="metadata"
                            muted
                            playsinline
                            aria-hidden="true"
                            class="max-h-full max-w-full rounded-lg bg-black object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)]"
                            :style="view.neighbourStyle"
                        />

                        <div
                            v-if="slide.position === 0 && view.currentIsPlayable"
                            class="pointer-events-none absolute inset-0 flex items-center justify-center"
                            :class="slidePadding(slide.image)"
                        >
                            <IconButton v-if="view.showPlayButton" :label="text.playVideo" variant="plain" size="xl" class="cape-gallery-arrow pointer-events-auto" @pointerdown.stop @click="controller.playVideo">
                                <Icon name="cape:solid:play" />
                            </IconButton>
                            <span v-else-if="view.showSpinner" class="size-10 text-white/80">
                                <Icon name="cape:outline:spinner" class="animate-spin" />
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="view.showProgress" :key="view.slideshowKey" class="pointer-events-none absolute inset-x-0 top-0 z-30 h-0.5 bg-white/10">
                <div class="cape-gallery-progress h-full bg-white/70" :style="{ animationDuration: `${slideshowInterval}ms` }" />
            </div>

            <div class="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4" :class="chromeClass">
                <span v-if="images.length > 1" class="cape-gallery-pill rounded-full px-3 py-1.5 text-sm font-medium tabular-nums text-white/90">
                    {{ format(text.counter, { current: view.target + 1, total: images.length }) }}
                </span>
                <span v-else aria-hidden="true" />

                <div class="cape-gallery-pill flex items-center gap-0.5 rounded-full p-1">
                    <IconButton v-if="!view.currentIsPlayable" :label="view.zoomed ? text.zoomOut : view.zoomsToActualSize ? text.zoomActualSize : text.zoomIn" variant="plain" size="lg" class="cape-gallery-tool" @click="controller.toggleActualSize">
                        <Icon name="cape:solid:zoom-out" v-if="view.zoomed" />
                        <Icon name="cape:solid:zoom-in" v-else />
                    </IconButton>
                    <IconButton v-if="images.length > 1" :label="view.slideshowPlaying ? text.pause : text.play" variant="plain" size="lg" class="cape-gallery-tool" @click="controller.toggleSlideshow">
                        <Icon name="cape:solid:pause" v-if="view.slideshowPlaying" />
                        <Icon name="cape:solid:play" v-else />
                    </IconButton>
                    <IconButton v-if="view.canFullscreen" :label="view.fullscreen ? text.exitFullscreen : text.fullscreen" variant="plain" size="lg" class="cape-gallery-tool" @click="controller.toggleFullscreen">
                        <Icon name="cape:solid:fullscreen-exit" v-if="view.fullscreen" />
                        <Icon name="cape:solid:fullscreen" v-else />
                    </IconButton>
                    <span v-if="view.downloads.length" ref="downloadButton">
                        <IconButton
                            :label="text.download"
                            variant="plain"
                            size="lg"
                            class="cape-gallery-tool"
                            :disabled="view.downloading"
                            :aria-busy="view.downloading"
                            :aria-haspopup="view.downloads.length > 1 ? 'menu' : undefined"
                            :aria-expanded="view.downloads.length > 1 ? view.downloadMenuOpen : undefined"
                            @click="controller.pressDownload"
                        >
                            <Icon name="cape:outline:spinner" class="animate-spin" v-if="view.downloading" />
                            <Icon name="cape:solid:download" v-else />
                        </IconButton>
                    </span>
                    <template v-if="closable">
                        <span class="mx-0.5 h-5 w-px bg-white/15" aria-hidden="true" />
                        <IconButton :label="text.close" variant="plain" size="lg" class="cape-gallery-tool" @click="controller.close">
                            <Icon name="cape:solid:x-mark" />
                        </IconButton>
                    </template>
                </div>

                <div
                    v-if="view.downloadMenuOpen"
                    ref="downloadMenu"
                    class="cape-gallery-pill absolute right-3 top-full min-w-44 rounded-cape-menu p-1 sm:right-4"
                    role="menu"
                    :aria-label="text.download"
                >
                    <button
                        v-for="entry in view.downloads"
                        :key="entry.src"
                        type="button"
                        role="menuitem"
                        class="cape-gallery-tool flex h-9 w-full items-center whitespace-nowrap rounded-cape-control px-3 text-start text-sm"
                        @click="controller.download(entry)"
                    >
                        {{ entry.label }}
                    </button>
                </div>
            </div>

            <template v-if="images.length > 1">
                <div class="cape-gallery-arrow-slot left-3 sm:left-5" :class="arrowClass(view.prevIndex)">
                    <IconButton :label="text.previous" variant="plain" size="xl" class="cape-gallery-arrow" @pointerdown.stop @click="controller.previous">
                        <Icon name="cape:solid:chevron-left" />
                    </IconButton>
                </div>
                <div class="cape-gallery-arrow-slot right-3 sm:right-5" :class="arrowClass(view.nextIndex)">
                    <IconButton :label="text.next" variant="plain" size="xl" class="cape-gallery-arrow" @pointerdown.stop @click="controller.next">
                        <Icon name="cape:solid:chevron-right" />
                    </IconButton>
                </div>
            </template>

            <div class="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-3 sm:pb-4" :class="chromeClass">
                <div v-if="view.currentIsVideo" class="cape-gallery-pill w-full max-w-2xl rounded-full p-1">
                    <VideoControls :video="video" :text="text" />
                </div>
                <p v-if="view.current?.caption" class="cape-gallery-pill max-w-3xl rounded-full px-3 py-1 text-center text-sm text-white/80">{{ view.current.caption }}</p>
                <div v-if="view.showThumbnails" class="cape-gallery-pill w-fit max-w-full overflow-hidden rounded-[14px] p-1">
                    <Thumbnails :images="images" :index="view.target" :label="thumbnailLabel" variant="overlay" @select="controller.selectThumbnail" />
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    /* A tint of its own, so white controls stay readable over a white picture as over the dark backdrop. */
    .cape-gallery-pill {
        pointer-events: auto;
        background-color: rgb(48 48 48 / 0.7);
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.15), 0 10px 30px -10px rgb(0 0 0 / 0.6);
        backdrop-filter: blur(16px) saturate(160%);
    }

    .cape-gallery-tool {
        color: rgb(255 255 255 / 0.85);
    }

    .cape-gallery-tool:hover {
        background-color: rgb(255 255 255 / 0.12);
        color: white;
    }

    .cape-gallery-tool:active {
        background-color: rgb(255 255 255 / 0.2);
    }

    .cape-gallery-arrow-slot {
        position: absolute;
        top: 50%;
        z-index: 20;
        transform: translateY(-50%);
        transition: opacity 200ms ease-out;
    }

    .cape-gallery-arrow {
        background-color: rgb(48 48 48 / 0.7);
        color: white;
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.15);
        backdrop-filter: blur(12px);
    }

    .cape-gallery-arrow:hover {
        background-color: rgb(72 72 72 / 0.8);
    }

    @media (hover: none) {
        .cape-gallery-arrow-slot {
            display: none;
        }
    }

    /* A player has no size of its own: it takes the widest box of its shape the space around it leaves. */
    .cape-gallery-embed-frame {
        aspect-ratio: var(--cape-gallery-player-ratio, 16 / 9);
        width: min(100cqw, 100cqh * var(--cape-gallery-player-ratio, 16 / 9));
    }

    .cape-gallery-progress {
        transform-origin: left;
        animation-name: cape-gallery-progress;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
    }

    @keyframes cape-gallery-progress {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
    }
}
</style>
