<script setup>
import { Badge, provideTheme } from '@cape-ui/cape-ui/vue';

provideTheme({
    badge: {
        colors: {
            dinghy: '#0ea5e9',
            keelboat: '#6366f1',
            catamaran: '#db2777',
        },
    },
});

const boats = [
    { name: 'Heron', class: 'dinghy' },
    { name: 'Low Tide', class: 'keelboat' },
    { name: 'Saltmarsh', class: 'catamaran' },
    { name: 'Petrel', class: 'dinghy' },
];
</script>

<template>
    <ul class="flex flex-col gap-2">
        <li v-for="boat in boats" :key="boat.name" class="flex items-center justify-between gap-4 text-sm text-cape-neutral-700 dark:text-cape-neutral-200">
            {{ boat.name }}
            <Badge :color="boat.class">{{ boat.class }}</Badge>
        </li>
    </ul>
</template>
