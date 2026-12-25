<script setup>
import { computed } from 'vue';
import { ARTWORK } from './artwork.js';

const props = defineProps({
    name: { type: String, required: true },
});

const artwork = computed(() => ARTWORK[props.name]);
</script>

<template>
    <svg :viewBox="artwork.viewBox" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <path v-for="[tone, d] in artwork.shapes" :key="d" :d="d" :style="{ fill: `var(--brand-${tone})` }" />
    </svg>
</template>
