<script setup>
import { Gallery } from '@cape-ui/cape-ui/vue';
import { picture, pictures, player } from '../_support/pictures.js';

const tour = {
    type: 'embed',
    src: player('Walk along the cliffs'),
    poster: picture({ hue: 195, width: 1280, height: 720 }),
    caption: 'Walk along the cliffs',
};

const images = [tour, ...pictures(3)];
</script>

<template>
    <div class="grid gap-4 sm:grid-cols-2">
        <Gallery :images="images" />
        <Gallery :images="images" :lightbox="false" />
    </div>
</template>
