<script setup>
import { computed, reactive } from 'vue';
import { SortMenu } from '@cape-ui/cape-ui/vue';

const cabins = [
    { name: 'Birchwater', sleeps: 4, price: 148, rating: 4.7 },
    { name: 'Ravens Ledge', sleeps: 2, price: 96, rating: 4.9 },
    { name: 'Tarn House', sleeps: 8, price: 265, rating: 4.4 },
    { name: 'Mosslight', sleeps: 3, price: 119, rating: 4.6 },
    { name: 'Fellside Barn', sleeps: 6, price: 210, rating: 4.8 },
    { name: 'Otter Holt', sleeps: 2, price: 84, rating: 4.2 },
];

const options = [
    { field: 'price', label: 'Price per night' },
    { field: 'rating', label: 'Guest rating' },
    { field: 'sleeps', label: 'Beds' },
    { field: 'name', label: 'Name' },
];

const state = reactive({ sort: 'rating', dir: 'desc' });

function setSort(field) {
    state.dir = state.sort === field && state.dir === 'desc' ? 'asc' : 'desc';
    state.sort = field;
}

const sorted = computed(() => {
    const direction = state.dir === 'asc' ? 1 : -1;

    return [...cabins].sort((a, b) => (a[state.sort] > b[state.sort] ? 1 : -1) * direction);
});
</script>

<template>
    <div class="space-y-3">
        <div class="flex items-center justify-between">
            <span class="text-sm text-cape-neutral-600 dark:text-cape-neutral-300">{{ cabins.length }} cabins, by {{ options.find((option) => option.field === state.sort).label.toLowerCase() }}</span>
            <SortMenu :options="options" :sort="state.sort" :dir="state.dir" @sort="setSort" />
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div v-for="cabin in sorted" :key="cabin.name" class="rounded-cape-card p-3 text-sm ring-1 ring-cape-neutral-200 dark:ring-white/10">
                <div class="font-medium">{{ cabin.name }}</div>
                <div class="text-cape-neutral-500 dark:text-cape-neutral-400">Sleeps {{ cabin.sleeps }} · {{ cabin.rating.toFixed(1) }} ★</div>
                <div class="mt-2 tabular-nums">{{ cabin.price }} € <span class="text-cape-neutral-500 dark:text-cape-neutral-400">per night</span></div>
            </div>
        </div>
    </div>
</template>
