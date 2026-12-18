<script setup>
import { ref } from 'vue';
import { ColorPicker } from '@cape-ui/cape-ui/vue';

const palette = ['#0e7490', '#15803d', '#b45309', '#be123c', '#6d28d9', '#475569', '#0f766e'];

const calendars = ref([
    { name: 'Workshop bookings', colour: '#0e7490' },
    { name: 'Deliveries', colour: '#b45309' },
    { name: 'Staff holidays', colour: '#6d28d9' },
]);
</script>

<template>
    <div class="max-w-md space-y-3">
        <div v-for="calendar in calendars" :key="calendar.name" class="flex items-center gap-4">
            <span class="flex flex-1 items-center gap-2 text-sm text-cape-neutral-900 dark:text-white">
                <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: calendar.colour }"></span>
                {{ calendar.name }}
            </span>
            <ColorPicker v-model="calendar.colour" :presets="palette" :formats="['hex']" :copyable="false" :labels="{ open: `Colour of ${calendar.name}` }" />
        </div>
    </div>
</template>
