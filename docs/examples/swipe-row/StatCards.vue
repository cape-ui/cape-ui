<script setup>
import { SwipeRow, SwipeSlide } from '@cape-ui/cape-ui/vue';

const figures = [
    { label: 'Bookings this week', value: '184', change: '+12 on last week' },
    { label: 'Occupancy', value: '86 %', change: '+4 points' },
    { label: 'Average stay', value: '2.7 nights', change: 'unchanged' },
    { label: 'Open enquiries', value: '9', change: '3 older than a day' },
];
</script>

<template>
    <SwipeRow>
        <SwipeSlide v-for="figure in figures" :key="figure.label" class="rounded-cape-card bg-white p-4 ring-1 ring-cape-neutral-200 sm:flex-1 dark:bg-cape-neutral-900 dark:ring-white/10">
            <div class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ figure.label }}</div>
            <div class="mt-1 text-2xl font-semibold tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">{{ figure.value }}</div>
            <div class="mt-1 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ figure.change }}</div>
        </SwipeSlide>
    </SwipeRow>
</template>
