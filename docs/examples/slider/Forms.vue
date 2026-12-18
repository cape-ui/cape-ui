<script setup>
import { ref } from 'vue';
import { Slider } from '@cape-ui/cape-ui/vue';

const volume = ref(40);
const roast = ref('medium');
const roasts = [
    { value: 'light', label: 'Light' },
    { value: 'medium', label: 'Medium' },
    { value: 'dark', label: 'Dark' },
];
</script>

<template>
    <div class="grid gap-x-10 gap-y-6 sm:grid-cols-3">
        <Named name="min / max / step" wide><Slider v-model="volume" :min="0" :max="100" :step="5" aria-label="Volume" /></Named>
        <Named name="options" wide><Slider v-model="roast" :options="roasts" aria-label="Roast" /></Named>
        <Named name="disabled" wide><Slider v-model="volume" disabled aria-label="Volume, locked" /></Named>
    </div>
</template>
