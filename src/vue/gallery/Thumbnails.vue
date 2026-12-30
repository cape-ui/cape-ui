<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import { firstFrame, isPlayable, thumbnailOf } from '../../core/gallery/media.js';
import { createThumbnails } from '../../core/gallery/thumbnails.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /** The same list the gallery or lightbox shows. A thumbnail uses `thumb`; without one it is a small copy drawn from `poster` or `src`. */
    images: { type: Array, required: true },
    /** The position of the picture marked as current, counted from 0; the strip scrolls it into view. */
    index: { type: Number, required: true },
    /** A function `(position) => string` giving each thumbnail its name for screen readers. */
    label: { type: Function, required: true },
    /** `surface` for a strip on the page, `overlay` for one on a dark backdrop such as the lightbox. */
    variant: { type: String, default: 'surface' },
});

const emit = defineEmits([
    /** A thumbnail was clicked. Carries its position in `images`, counted from 0. */
    'select',
]);
const strip = ref(null);

const { controller, view } = useController(createThumbnails, {
    read: () => props,
    elements: { strip: () => strip.value },
});
</script>

<template>
    <div ref="strip" class="cape-gallery-thumbnails flex gap-1.5 overflow-x-auto scroll-smooth p-1 [--cape-gallery-thumbnail-width:4.5rem] [scrollbar-width:none] sm:[--cape-gallery-thumbnail-width:5.25rem] [&::-webkit-scrollbar]:hidden" @scroll.passive="controller.followScroll">
        <span v-if="view.range.start > 0" aria-hidden="true" class="shrink-0" :style="view.before"></span>
        <button
            v-for="{ image, position, shows } in view.shown"
            :key="image.src + position"
            :data-position="position"
            type="button"
            :aria-label="label(position)"
            :aria-current="position === index ? 'true' : undefined"
            class="cape-gallery-thumbnail relative shrink-0 overflow-hidden rounded-md transition duration-200 ease-out focus-visible:outline-none"
            :class="
                position === index
                    ? variant === 'overlay' ? 'cape-gallery-thumbnail-active ring-2 ring-white/80' : 'cape-gallery-thumbnail-active ring-2 ring-cape-neutral-900/60 dark:ring-white/80'
                    : variant === 'overlay' ? 'ring-1 ring-white/10 hover:ring-white/50' : 'ring-1 ring-black/5 hover:ring-black/25 dark:ring-white/10 dark:hover:ring-white/40'
            "
            @click="emit('select', position)"
        >
            <video
                v-if="shows === 'frame'"
                :src="firstFrame(image.src)"
                preload="metadata"
                muted
                playsinline
                aria-hidden="true"
                class="pointer-events-none aspect-[3/2] h-12 w-auto bg-black object-cover sm:h-14"
            />
            <img v-else-if="shows === 'picture'" :src="thumbnailOf(image)" alt="" loading="lazy" decoding="async" fetchpriority="low" draggable="false" class="aspect-[3/2] h-12 w-auto object-cover sm:h-14" />
            <canvas
                v-else-if="shows === 'copy'"
                :ref="(element) => controller.draw(element, thumbnailOf(image))"
                aria-hidden="true"
                class="aspect-[3/2] h-12 w-auto sm:h-14"
                :class="variant === 'overlay' ? 'bg-white/10' : 'bg-cape-neutral-200 dark:bg-white/10'"
            />
            <span v-else aria-hidden="true" class="block aspect-[3/2] h-12 bg-black sm:h-14" />
            <span v-if="isPlayable(image)" class="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span class="flex size-6 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur-sm">
                    <Icon name="cape:solid:play" class="size-3 translate-x-px" />
                </span>
            </span>
        </button>
        <span v-if="view.range.end < images.length" aria-hidden="true" class="shrink-0" :style="view.after"></span>
    </div>
</template>

<style>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    .cape-gallery-thumbnail:focus-visible {
        box-shadow: 0 0 0 2px white, 0 0 0 3px rgb(0 0 0 / 0.55);
    }
}
</style>
