<script setup>
import { Gallery } from '@cape-ui/cape-ui/vue';
import { picture } from '../_support/pictures.js';

const images = [
    { src: picture({ hue: 205, width: 800, height: 1200 }), caption: 'Stairwell, portrait' },
    { src: picture({ hue: 32, width: 1800, height: 600 }), caption: 'Roof terrace, panorama' },
    { src: picture({ hue: 150, width: 1200, height: 800 }), caption: 'Garden side, fits the stage' },
];
</script>

<template>
    <div class="grid gap-x-6 gap-y-6 lg:grid-cols-3">
        <Named v-for="fit in ['ambient', 'contain', 'cover']" :key="fit" :name="fit" wide>
            <Gallery :images="images" :fit="fit" :downloadable="false" />
        </Named>
    </div>
</template>
