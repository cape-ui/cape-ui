<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import { useVideo } from './composables/useVideo.js';
import { createGallery } from '../../core/gallery/gallery.js';
import { GALLERY_LABELS, format, itemLabel } from '../../core/gallery/labels.js';
import { EMBED_ALLOW, firstFrame, stillOf } from '../../core/gallery/media.js';
import { useController } from '../composables/useController.js';
import IconButton from '../actions/IconButton.vue';
import Lightbox from './Lightbox.vue';
import Thumbnails from './Thumbnails.vue';
import VideoControls from './VideoControls.vue';

const props = defineProps({
    /** The pictures and videos. Each item: `{ src, thumb?, preview?, caption?, alt?, filename?, downloads?, type?, poster?, ambient? }`; only `src` is required. A player of another site is `{ type: 'embed', src, poster, aspect? }` with the player's address as `src` and its shape as `aspect`, `16 / 9` unless given. Nothing is shown while the list is empty. */
    images: { type: Array, required: true },
    /** The position in `images` shown first, counted from 0. */
    start: { type: Number, default: 0 },
    /** The shape of the stage as a CSS ratio, such as `3 / 2` or `16 / 9`. */
    aspect: { type: String, default: '3 / 2' },
    /**
     * What happens to a picture that is not the shape of the stage. `contain` shows it whole
     * with plain bars; `ambient` is `contain` with the bars filled from the picture's own edge;
     * `cover` crops it to fill and has no bars.
     */
    fit: { type: String, default: 'ambient' },
    /** After the last picture comes the first again, and the other way round. */
    loop: { type: Boolean, default: true },
    /** Shows the strip of small pictures below the stage. It only appears with more than one picture. */
    thumbnails: { type: Boolean, default: true },
    /** A click or tap on the stage opens the full-screen view. With `false` a video or an embedded player plays on the stage itself. */
    lightbox: { type: Boolean, default: true },
    /** Shows the `caption` of the current picture on the stage. */
    captions: { type: Boolean, default: true },
    /** Shows the download button in the full-screen view. */
    downloadable: { type: Boolean, default: true },
    /** A video starts playing as soon as the full-screen view shows it. */
    autoplay: { type: Boolean, default: true },
    /** Your wording for buttons and screen readers, by the keys of `GALLERY_LABELS`; what you leave out stays English. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** Another picture came to the front. Carries its position in `images`, counted from 0. */
    'change',
]);

const text = computed(() => ({ ...GALLERY_LABELS, ...props.labels }));
const root = ref(null);
const stage = ref(null);
const track = ref(null);

const { controller, view } = useController(createGallery, {
    read: () => props,
    emit,
    elements: { root: () => root.value, stage: () => stage.value, track: () => track.value },
});

const video = useVideo(controller.video);
</script>

<template>
    <div
        v-if="images.length"
        ref="root"
        class="cape-gallery space-y-2"
        :data-cape-lightbox="lightbox ? '' : undefined"
        @pointerenter="controller.pointerEnter"
        @pointerleave="controller.pointerLeave"
    >
        <div
            ref="stage"
            class="group relative overflow-hidden rounded-cape-card bg-cape-neutral-100 ring-1 ring-cape-neutral-200 dark:bg-white/5 dark:ring-white/10"
            :class="view.currentIsPlayable ? 'cursor-pointer' : lightbox ? 'cursor-zoom-in' : ''"
            :style="{ aspectRatio: aspect }"
            style="touch-action: pan-y"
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
                    class="absolute inset-0"
                    :class="{ 'cape-gallery-ambient': slide.ambient, 'flex items-center justify-center [container-type:size]': slide.player }"
                    :data-ambient="slide.ambient?.axis"
                    :style="{ transform: `translate3d(${slide.position * 100}%, 0, 0)`, visibility: slide.position !== 0 && view.resting ? 'hidden' : undefined, ...slide.ambient?.style }"
                >
                    <template v-if="slide.ambient?.fromFrame">
                        <canvas
                            v-for="side in ['start', 'end']"
                            :key="side"
                            :ref="(element) => controller.edge(element, slide.image, slide.ambient.axis, side)"
                            class="cape-gallery-ambient-edge"
                            :data-edge="side"
                            aria-hidden="true"
                        />
                    </template>
                    <video
                        v-if="slide.shows === 'video'"
                        :ref="video.bind"
                        :key="slide.image.src"
                        :src="slide.image.src"
                        :poster="slide.image.poster"
                        :aria-label="slide.image.alt ?? slide.image.caption ?? undefined"
                        preload="metadata"
                        playsinline
                        class="size-full"
                        :class="[slide.fit === 'cover' ? 'object-cover' : 'object-contain', slide.ambient ? '' : 'bg-black']"
                        v-on="video.listeners"
                        @loadedmetadata="controller.videoLoaded(slide.image, $event)"
                        @loadeddata="controller.frameLoaded(slide.image, $event)"
                    />
                    <div
                        v-else-if="slide.player"
                        :key="slide.image.src"
                        class="cape-gallery-embed-frame relative overflow-hidden bg-black"
                        :style="slide.player"
                    >
                        <iframe
                            v-if="slide.shows === 'embed'"
                            :src="slide.image.src"
                            :title="slide.image.alt ?? slide.image.caption ?? itemLabel(text, slide.image, view.index)"
                            :allow="EMBED_ALLOW"
                            allowfullscreen
                            referrerpolicy="strict-origin-when-cross-origin"
                            class="cape-gallery-embed size-full border-0"
                        />
                        <img
                            v-else-if="stillOf(slide.image)"
                            :src="stillOf(slide.image)"
                            :alt="slide.position === 0 ? (slide.image.alt ?? slide.image.caption ?? '') : ''"
                            draggable="false"
                            class="pointer-events-none size-full select-none object-cover"
                        />
                    </div>
                    <img
                        v-else-if="slide.shows === 'still'"
                        :key="slide.image.src"
                        :src="stillOf(slide.image)"
                        :alt="slide.position === 0 ? (slide.image.alt ?? slide.image.caption ?? '') : ''"
                        draggable="false"
                        class="size-full select-none"
                        :class="slide.fit === 'cover' ? 'object-cover' : 'object-contain'"
                        @load="controller.stillLoaded(slide.image, $event)"
                    />
                    <video
                        v-else-if="slide.shows === 'frame'"
                        :key="slide.image.src"
                        :src="firstFrame(slide.image.src)"
                        :aria-label="slide.position === 0 ? (slide.image.alt ?? slide.image.caption ?? undefined) : undefined"
                        preload="metadata"
                        muted
                        playsinline
                        class="pointer-events-none size-full"
                        :class="[slide.fit === 'cover' ? 'object-cover' : 'object-contain', slide.ambient ? '' : 'bg-black']"
                        @loadedmetadata="controller.videoLoaded(slide.image, $event)"
                        @loadeddata="controller.frameLoaded(slide.image, $event)"
                    />
                    <div v-else-if="slide.shows === 'blank'" class="size-full bg-black" />
                </div>
            </div>

            <div
                v-if="view.showPlayBadge"
                class="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
                <span class="cape-gallery-play-badge flex size-12 items-center justify-center rounded-full">
                    <Icon name="cape:solid:play" class="size-5 translate-x-px" />
                </span>
            </div>

            <template v-if="images.length > 1">
                <div v-if="view.prevIndex !== null" class="absolute left-2 top-1/2 -translate-y-1/2">
                    <IconButton :label="text.previous" variant="plain" size="md" class="cape-gallery-inline-arrow" @pointerdown.stop @click="controller.step(-1)">
                        <Icon name="cape:solid:chevron-left" />
                    </IconButton>
                </div>
                <div v-if="view.nextIndex !== null" class="absolute right-2 top-1/2 -translate-y-1/2">
                    <IconButton :label="text.next" variant="plain" size="md" class="cape-gallery-inline-arrow" @pointerdown.stop @click="controller.step(1)">
                        <Icon name="cape:solid:chevron-right" />
                    </IconButton>
                </div>
            </template>

            <div
                v-if="view.inlineVideo"
                class="cape-gallery-inline-controls absolute inset-x-2 bottom-2 rounded-full bg-black/55 p-0.5 text-white backdrop-blur-sm"
                :data-playing="video.playing ? '' : undefined"
            >
                <VideoControls :video="video" :text="text" size="md" />
            </div>

            <span
                v-if="view.caption && !view.playerShown"
                class="pointer-events-none absolute bottom-2 left-1/2 max-w-[calc(100%-10rem)] -translate-x-1/2 truncate rounded-full bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm"
            >
                {{ view.caption }}
            </span>

            <span
                v-if="images.length > 1 && !view.playerShown"
                class="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-medium tabular-nums text-white backdrop-blur-sm"
            >
                {{ format(text.counter, { current: view.target + 1, total: images.length }) }}
            </span>

            <div v-if="lightbox" class="absolute right-2 top-2">
                <IconButton :label="text.open" variant="plain" size="md" class="cape-gallery-inline-open" @pointerdown.stop @click="controller.openLightbox">
                    <Icon name="cape:solid:fullscreen" />
                </IconButton>
            </div>
        </div>

        <Thumbnails
            v-if="thumbnails && images.length > 1"
            :images="images"
            :index="view.target"
            :label="(position) => itemLabel(text, images[position], position)"
            @select="controller.goTo"
        />

        <Lightbox
            v-if="lightbox"
            :images="images"
            :index="view.lightboxIndex"
            :origin="controller.originOf"
            :loop="loop"
            :downloadable="downloadable"
            :autoplay="autoplay"
            :labels="labels"
            @update:index="controller.lightboxChanged"
            @close="controller.closeLightbox"
        />
    </div>
</template>

<style>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    .cape-gallery-inline-arrow,
    .cape-gallery-inline-open {
        background-color: rgb(0 0 0 / 0.28);
        color: rgb(255 255 255 / 0.92);
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14);
        backdrop-filter: blur(6px);
        opacity: 0;
        transition: opacity var(--cape-duration-hover) ease-out, background-color var(--cape-duration-fast) ease-out;
    }

    .group:hover .cape-gallery-inline-arrow,
    .group:hover .cape-gallery-inline-open,
    .cape-gallery-inline-arrow:focus-visible,
    .cape-gallery-inline-open:focus-visible {
        opacity: 1;
    }

    .cape-gallery-inline-arrow:hover,
    .cape-gallery-inline-open:hover {
        background-color: rgb(0 0 0 / 0.45);
    }

    /*
     * Each bar shows the outermost 4% of the picture, stretched across the bar and blurred, so it
     * continues the picture's own edge without reading a pixel. A video without a poster draws the
     * same strip of its first frame into a canvas per bar. The bars reach past the slide by
     * the blur's width, where the slide cuts them off, so the blur never fades into the stage.
     */
    .cape-gallery-ambient {
        --cape-gallery-ambient-reach: 96px;
        isolation: isolate;
        overflow: hidden;
    }

    .cape-gallery-ambient::before,
    .cape-gallery-ambient::after,
    .cape-gallery-ambient-edge {
        position: absolute;
        z-index: -1;
        filter: blur(44px) saturate(1.2);
        opacity: 0.62;
    }

    .cape-gallery-ambient::before,
    .cape-gallery-ambient::after {
        content: '';
        background-image: var(--cape-gallery-ambient-image);
        background-repeat: no-repeat;
    }

    .dark .cape-gallery-ambient::before,
    .dark .cape-gallery-ambient::after,
    .dark .cape-gallery-ambient-edge {
        opacity: 0.55;
    }

    .cape-gallery-ambient[data-ambient='x']::before,
    .cape-gallery-ambient[data-ambient='x']::after,
    .cape-gallery-ambient[data-ambient='x'] > .cape-gallery-ambient-edge {
        top: calc(var(--cape-gallery-ambient-reach) * -1);
        height: calc(100% + var(--cape-gallery-ambient-reach) * 2);
        width: calc(var(--cape-gallery-ambient-bar) + var(--cape-gallery-ambient-reach) * 2);
        background-size: 2500% 100%;
    }

    .cape-gallery-ambient[data-ambient='x']::before,
    .cape-gallery-ambient[data-ambient='x'] > [data-edge='start'] {
        left: calc(var(--cape-gallery-ambient-reach) * -1);
        background-position: left center;
    }

    .cape-gallery-ambient[data-ambient='x']::after,
    .cape-gallery-ambient[data-ambient='x'] > [data-edge='end'] {
        right: calc(var(--cape-gallery-ambient-reach) * -1);
        background-position: right center;
    }

    .cape-gallery-ambient[data-ambient='y']::before,
    .cape-gallery-ambient[data-ambient='y']::after,
    .cape-gallery-ambient[data-ambient='y'] > .cape-gallery-ambient-edge {
        left: calc(var(--cape-gallery-ambient-reach) * -1);
        width: calc(100% + var(--cape-gallery-ambient-reach) * 2);
        height: calc(var(--cape-gallery-ambient-bar) + var(--cape-gallery-ambient-reach) * 2);
        background-size: 100% 2500%;
    }

    .cape-gallery-ambient[data-ambient='y']::before,
    .cape-gallery-ambient[data-ambient='y'] > [data-edge='start'] {
        top: calc(var(--cape-gallery-ambient-reach) * -1);
        background-position: center top;
    }

    .cape-gallery-ambient[data-ambient='y']::after,
    .cape-gallery-ambient[data-ambient='y'] > [data-edge='end'] {
        bottom: calc(var(--cape-gallery-ambient-reach) * -1);
        background-position: center bottom;
    }

    .cape-gallery-play-badge {
        background-color: rgb(0 0 0 / 0.4);
        color: white;
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
        backdrop-filter: blur(6px);
    }

    .cape-gallery-inline-controls {
        transition: opacity var(--cape-duration-hover) ease-out;
    }

    .cape-gallery-inline-controls[data-playing] {
        opacity: 0;
    }

    .group:hover .cape-gallery-inline-controls,
    .cape-gallery-inline-controls:focus-within {
        opacity: 1;
    }

    @media (hover: none) {
        .cape-gallery-inline-arrow {
            display: none;
        }

        .cape-gallery-inline-open,
        .cape-gallery-inline-controls[data-playing] {
            opacity: 1;
        }
    }
}
</style>
