<script setup>
import { ref } from 'vue';
import { openLightbox, vPreloadImage } from '@cape-ui/cape-ui/vue';
import { pictures } from '../_support/pictures.js';

const images = pictures(8);
const thumbs = ref([]);

function open(index) {
    openLightbox(images, {
        start: index,
        origin: (position) => thumbs.value[position]?.getBoundingClientRect() ?? null,
        originRadius: 8,
    });
}
</script>

<template>
    <div class="grid grid-cols-4 gap-2 sm:grid-cols-8">
        <button
            v-for="(image, index) in images"
            :key="image.caption"
            :ref="(element) => (thumbs[index] = element)"
            type="button"
            :aria-label="`Open ${image.caption}`"
            class="cursor-zoom-in overflow-hidden rounded-cape-menu ring-1 ring-cape-neutral-200 dark:ring-white/10"
            @click="open(index)"
        >
            <img v-preload-image="image.src" :src="image.thumb" alt="" class="aspect-[3/2] w-full object-cover" />
        </button>
    </div>
</template>
