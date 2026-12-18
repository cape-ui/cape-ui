<script setup>
import { computed, ref } from 'vue';
import { Checkbox } from '@cape-ui/cape-ui/vue';

const steps = ref([
    { text: 'Count the till', done: true },
    { text: 'Switch off the espresso machine', done: true },
    { text: 'Put the bread order in for tomorrow', done: false },
    { text: 'Lock the terrace door', done: false },
]);

const left = computed(() => steps.value.filter((step) => !step.done).length);
</script>

<template>
    <div class="max-w-sm">
        <div class="mb-2 text-sm font-medium text-cape-neutral-900 dark:text-white">Closing the café</div>
        <div v-for="step in steps" :key="step.text" class="flex items-center gap-3 py-2">
            <Checkbox v-model="step.done" round :aria-label="step.text" />
            <span class="text-sm" :class="step.done ? 'text-cape-neutral-500 dark:text-cape-neutral-400 line-through' : 'text-cape-neutral-900 dark:text-white'">{{ step.text }}</span>
        </div>
        <div class="mt-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ left ? `${left} still to do` : 'All done, good night' }}</div>
    </div>
</template>
