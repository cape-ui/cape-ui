<script setup>
import { computed, reactive } from 'vue';
import { Checkbox, Progress } from '@cape-ui/cape-ui/vue';

const steps = reactive([
    { label: 'Add your shop logo', done: true },
    { label: 'Create the first product', done: true },
    { label: 'Set the shipping rates', done: false },
    { label: 'Connect a payment provider', done: false },
    { label: 'Place a test order', done: false },
]);

const done = computed(() => steps.filter((step) => step.done).length);
</script>

<template>
    <div class="max-w-sm space-y-3">
        <div class="flex justify-between text-sm">
            <span class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Getting started</span>
            <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ done }} of {{ steps.length }}</span>
        </div>
        <Progress :value="done" :max="steps.length" :variant="done === steps.length ? 'success' : 'primary'" aria-label="Getting started" />
        <label v-for="step in steps" :key="step.label" class="flex items-center gap-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            <Checkbox v-model="step.done" round />
            <span :class="step.done ? 'line-through opacity-75' : ''">{{ step.label }}</span>
        </label>
    </div>
</template>
