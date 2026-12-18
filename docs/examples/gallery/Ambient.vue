<script setup>
import { Gallery } from '@cape-ui/cape-ui/vue';
import { picture } from '../_support/pictures.js';

const images = [
    { src: picture({ hue: 205, width: 800, height: 1200 }), caption: 'Stairwell, portrait' },
    { src: picture({ hue: 32, width: 1800, height: 600 }), caption: 'Roof terrace, panorama' },
    { src: picture({ hue: 150, width: 1200, height: 800 }), caption: 'Garden side, fits the stage' },
    { src: picture({ hue: 285, width: 1000, height: 1000 }), caption: 'Floor plan, square' },
];
</script>

<template>
    <div class="mx-auto max-w-xl">
        <Gallery :images="images" :downloadable="false" />
    </div>
</template>
