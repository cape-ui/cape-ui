<script setup>
import { ref } from 'vue';
import { Gallery } from '@cape-ui/cape-ui/vue';
import { pictures } from '../_support/pictures.js';

const images = pictures(6);
const shown = ref(0);
</script>

<template>
    <div class="mx-auto max-w-xl space-y-2">
        <Gallery :images="images" @change="shown = $event" />
        <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Holiday cottage “Ravens Ledge”, picture {{ shown + 1 }} of {{ images.length }}</div>
    </div>
</template>
