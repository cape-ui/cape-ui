<script setup>
import { computed, ref } from 'vue';
import { OptionStrip } from '@cape-ui/cape-ui/vue';

const tasks = [
    { title: 'Call back Northgate Bakery', mine: true, overdue: true, flagged: false },
    { title: 'Check the returns cage', mine: false, overdue: true, flagged: false },
    { title: 'Prepare the trade fair order', mine: true, overdue: false, flagged: true },
    { title: 'Renew the software licences', mine: false, overdue: false, flagged: true },
    { title: 'Update the price list', mine: true, overdue: false, flagged: false },
];

const filters = [
    { value: 'mine', label: 'Mine', count: tasks.filter((task) => task.mine).length },
    { value: 'overdue', label: 'Overdue', count: tasks.filter((task) => task.overdue).length },
    { value: 'flagged', label: 'Flagged', count: tasks.filter((task) => task.flagged).length },
];

const active = ref(['mine']);
const shown = computed(() => tasks.filter((task) => active.value.every((filter) => task[filter])));
</script>

<template>
    <div class="max-w-md">
        <OptionStrip v-model="active" :options="filters" multiple aria-label="Quick filters" />
        <div class="mt-3 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="task in shown" :key="task.title" class="py-2 text-cape-neutral-900 dark:text-cape-neutral-100">{{ task.title }}</div>
            <div v-if="!shown.length" class="py-2 text-cape-neutral-500 dark:text-cape-neutral-400">No task matches all of these filters.</div>
        </div>
    </div>
</template>
