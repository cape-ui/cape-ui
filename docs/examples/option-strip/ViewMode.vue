<script setup>
import { ref } from 'vue';
import { OptionStrip } from '@cape-ui/cape-ui/vue';

const modes = [
    { value: 'list', label: 'List', icon: 'cape:solid:mode-list', hideLabel: true },
    { value: 'cards', label: 'Cards', icon: 'cape:solid:mode-cards', hideLabel: true },
];

const rooms = [
    { name: 'Harbour room', seats: '12 seats' },
    { name: 'Lighthouse', seats: '6 seats' },
    { name: 'Boathouse', seats: '24 seats' },
    { name: 'Crow\'s nest', seats: '4 seats' },
];

const mode = ref('list');
</script>

<template>
    <div class="max-w-md">
        <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Meeting rooms</p>
            <OptionStrip v-model="mode" :options="modes" size="sm" aria-label="View" />
        </div>
        <div class="mt-3 text-sm" :class="mode === 'cards' ? 'grid grid-cols-2 gap-2' : 'divide-y divide-cape-neutral-200 dark:divide-white/10'">
            <div
                v-for="room in rooms"
                :key="room.name"
                :class="mode === 'cards' ? 'rounded-cape-menu border border-cape-neutral-200 p-3 dark:border-white/10' : 'flex justify-between py-2'"
            >
                <p class="text-cape-neutral-900 dark:text-cape-neutral-100">{{ room.name }}</p>
                <p class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ room.seats }}</p>
            </div>
        </div>
    </div>
</template>
