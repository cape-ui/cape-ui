<script setup>
import { computed, ref } from 'vue';
import { Button, ButtonGroup } from '@cape-ui/cape-ui/vue';

const ranges = [
    { key: 'day', label: 'Day', summary: 'Thursday: 3 appointments, first at 09:30' },
    { key: 'week', label: 'Week', summary: 'Week 24: 14 appointments, 2 still unconfirmed' },
    { key: 'month', label: 'Month', summary: 'June: 61 appointments across 4 rooms' },
];

const range = ref('week');
const summary = computed(() => ranges.find((entry) => entry.key === range.value).summary);
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <ButtonGroup aria-label="Calendar range">
            <Button
                v-for="entry in ranges"
                :key="entry.key"
                variant="outlined"
                :aria-pressed="range === entry.key"
                :class="range === entry.key ? 'bg-cape-primary-50 text-cape-primary-700 dark:bg-cape-primary-500/15 dark:text-cape-primary-200' : ''"
                @click="range = entry.key"
            >
                {{ entry.label }}
            </Button>
        </ButtonGroup>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ summary }}</span>
    </div>
</template>
