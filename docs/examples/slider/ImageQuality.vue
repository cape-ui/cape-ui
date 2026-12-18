<script setup>
import { computed, ref } from 'vue';
import { Slider } from '@cape-ui/cape-ui/vue';

const stops = [
    { value: 'draft', label: 'Draft', size: '0.4 MB', use: 'Good for a quick look by email.' },
    { value: 'web', label: 'Web', size: '1.1 MB', use: 'Sharp on screens, loads fast.' },
    { value: 'print', label: 'Print', size: '6.8 MB', use: 'For prints up to A3.' },
    { value: 'original', label: 'Original', size: '24 MB', use: 'Untouched, as it left the camera.' },
];

const quality = ref('web');
const chosen = computed(() => stops.find((stop) => stop.value === quality.value));
</script>

<template>
    <div class="max-w-md">
        <div class="mb-3 text-sm font-medium text-cape-neutral-900 dark:text-white">Export quality</div>
        <Slider v-model="quality" :options="stops" aria-label="Export quality" />
        <div class="mt-4 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            <span class="font-medium tabular-nums text-cape-neutral-900 dark:text-white">{{ chosen.size }}</span> per photo. {{ chosen.use }}
        </div>
    </div>
</template>
