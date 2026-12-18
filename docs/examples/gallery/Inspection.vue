<script setup>
import { ref } from 'vue';
import { Button, Lightbox, Thumbnails } from '@cape-ui/cape-ui/vue';
import { pictures } from '../_support/pictures.js';

const images = pictures(5);
const picked = ref(0);
const openIndex = ref(null);

function step(index) {
    openIndex.value = index;
    picked.value = index ?? picked.value;
}
</script>

<template>
    <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="text-sm">
                <div class="font-medium">Site inspection, plot 14</div>
                <div class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ images[picked].caption }} · photo {{ picked + 1 }} of {{ images.length }}</div>
            </div>
            <Button variant="secondary" @click="openIndex = picked">View full screen</Button>
        </div>

        <Thumbnails :images="images" :index="picked" :label="(position) => `Photo ${position + 1}`" @select="picked = $event" />

        <Lightbox :index="openIndex" :images="images" :thumbnails="false" :downloadable="false" @update:index="step" />
    </div>
</template>
