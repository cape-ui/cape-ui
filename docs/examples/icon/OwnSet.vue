<script setup>
import { ref } from 'vue';
import { Badge, Icon, TextField, provideIcons } from '@cape-ui/cape-ui/vue';

const line = 'stroke-linecap="round" stroke-linejoin="round"';

provideIcons({
    search: { box: '0 0 24 24', stroke: true, html: `<circle cx="11" cy="11" r="6" /><path ${line} d="m20 20-4.5-4.5" />` },
    clock: { box: '0 0 24 24', stroke: true, html: `<circle cx="12" cy="12" r="9" /><path ${line} d="M12 7v5l3 2" />` },
    parcel: { box: '0 0 24 24', stroke: true, html: `<path ${line} d="m4 8 8-4 8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4m-8 4v8" />` },
    pin: { box: '0 0 24 24', stroke: true, html: `<path ${line} d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10Z" /><circle cx="12" cy="11" r="2" />` },
    dot: { box: '0 0 20 20', html: '<circle cx="10" cy="10" r="5" />' },
});

const query = ref('');
const stops = [
    { icon: 'parcel', text: 'Picked up at Halden Ceramics', time: '08:12' },
    { icon: 'clock', text: 'Waiting at the Ostend depot', time: '11:40' },
    { icon: 'pin', text: 'Out for delivery in Marlow', time: '14:05' },
];
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-3">
        <div class="flex items-center gap-2">
            <TextField v-model="query" icon="search" placeholder="Search stops" class="flex-1" />
            <Badge variant="success" icon="dot">On time</Badge>
        </div>
        <div v-for="stop in stops.filter((entry) => entry.text.toLowerCase().includes(query.toLowerCase()))" :key="stop.text" class="flex items-center gap-3 text-sm">
            <Icon :name="stop.icon" class="h-5 w-5 shrink-0 text-cape-primary-600 dark:text-cape-primary-400" />
            <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ stop.text }}</span>
            <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ stop.time }}</span>
        </div>
    </div>
</template>
