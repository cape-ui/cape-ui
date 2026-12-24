<script setup>
import { ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    { key: 'trips', label: 'Trips', items: [{ label: 'Upcoming', href: '#/upcoming' }, { label: 'Past', href: '#/past' }] },
    { key: 'fleet', label: 'Fleet', items: [{ label: 'Coaches', href: '#/coaches' }, { label: 'Drivers', href: '#/drivers' }] },
    { key: 'office', label: 'Office', items: [{ label: 'Timetable', href: '#/timetable' }, { label: 'Fares', href: '#/fares' }] },
];

const current = ref('#/upcoming');
const closed = ref(['office']);

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-8">
        <NavTree v-model:closed="closed" :groups="groups" :current="current" collapsible class="w-64" @navigate="open" />
        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">To store: <code>{{ JSON.stringify(closed) }}</code></p>
    </div>
</template>
