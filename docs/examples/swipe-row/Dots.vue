<script setup>
import { SwipeRow, SwipeSlide } from '@cape-ui/cape-ui/vue';

const stops = ['Harbour', 'Old town', 'Lighthouse'];
</script>

<template>
    <div class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        <Named v-for="dots in [true, false]" :key="String(dots)" name="dots" :off="!dots" wide>
            <SwipeRow always :dots="dots">
                <SwipeSlide v-for="stop in stops" :key="stop">
                    <div class="rounded-cape-card p-4 text-sm text-cape-neutral-700 ring-1 ring-inset ring-cape-neutral-200 dark:text-cape-neutral-300 dark:ring-white/10">{{ stop }}</div>
                </SwipeSlide>
            </SwipeRow>
        </Named>
    </div>
</template>
