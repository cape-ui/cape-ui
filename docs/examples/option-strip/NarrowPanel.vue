<script setup>
import { computed, ref } from 'vue';
import { OptionStrip } from '@cape-ui/cape-ui/vue';

const tasks = [
    { title: 'Order new mooring lines', done: false },
    { title: 'Repaint the slipway markings', done: false },
    { title: 'Book the crane for spring', done: false },
    { title: 'Renew the harbour permit', done: true },
    { title: 'Service the outboard', done: true },
];

const lists = [
    { value: 'open', label: 'Open', icon: 'cape:outline:clipboard-document', count: tasks.filter((task) => !task.done).length },
    { value: 'done', label: 'Done', icon: 'cape:outline:check-circle', count: tasks.filter((task) => task.done).length },
];

const list = ref('open');
const shown = computed(() => tasks.filter((task) => task.done === (list.value === 'done')));
</script>

<template>
    <div class="w-80 min-w-28 max-w-full resize-x overflow-hidden rounded-cape-card p-3 ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <OptionStrip v-model="list" :options="lists" size="sm" collapsible aria-label="Tasks" />
        <div class="mt-2 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="task in shown" :key="task.title" class="truncate py-2 text-cape-neutral-900 dark:text-cape-neutral-100">{{ task.title }}</div>
        </div>
    </div>
</template>
