<script setup>
import { computed, ref } from 'vue';
import { Slider } from '@cape-ui/cape-ui/vue';

const budget = ref(40);
const reach = computed(() => (budget.value * 180).toLocaleString('en-GB'));
</script>

<template>
    <div class="max-w-md">
        <div class="mb-3 flex items-baseline justify-between">
            <span class="text-sm font-medium text-cape-neutral-900 dark:text-white">Daily budget</span>
            <span class="text-lg font-semibold tabular-nums text-cape-neutral-900 dark:text-white">€ {{ budget }}</span>
        </div>
        <Slider v-model="budget" :min="5" :max="150" :step="5" min-label="€ 5" max-label="€ 150" aria-label="Daily budget" />
        <div class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Reaches about {{ reach }} people a day.</div>
    </div>
</template>
