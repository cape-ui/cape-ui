<script setup>
import { ref } from 'vue';
import { Combobox, DateTimeField, NumberField, provideIcons } from '@cape-ui/cape-ui/vue';

const line = 'stroke-linecap="square" stroke-linejoin="miter"';

provideIcons({
    'cape:solid:chevron-down': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="m6 9 6 6 6-6" />` },
    'cape:solid:x-mark': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="M6 6l12 12M18 6 6 18" />` },
    'cape:solid:check-mark': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="m5 12 5 5 9-10" />` },
    'cape:solid:search': { box: '0 0 24 24', stroke: 2, html: `<rect x="4" y="4" width="12" height="12" /><path ${line} d="m16 16 4 4" />` },
    'cape:solid:calendar': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />` },
    'cape:solid:plus': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="M12 5v14M5 12h14" />` },
    'cape:solid:minus': { box: '0 0 24 24', stroke: 2, html: `<path ${line} d="M5 12h14" />` },
});

const berths = ['Berth A1', 'Berth A2', 'Berth B4', 'Berth C7'].map((label) => ({ value: label, label }));
const berth = ref('Berth B4');
const arrival = ref('2027-06-16');
const crew = ref(4);
</script>

<template>
    <div class="grid w-full max-w-2xl sm:grid-cols-3 gap-3">
        <Combobox v-model="berth" :options="berths" />
        <DateTimeField v-model="arrival" mode="date" />
        <NumberField v-model="crew" stepper :min="1" />
    </div>
</template>
