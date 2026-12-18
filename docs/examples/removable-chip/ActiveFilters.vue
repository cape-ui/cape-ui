<script setup>
import { computed, ref } from 'vue';
import { Button, RemovableChip } from '@cape-ui/cape-ui/vue';

const ALL = [
    { key: 'colour', label: 'Colour: sage green' },
    { key: 'size', label: 'Size: M' },
    { key: 'price', label: 'Under € 80' },
    { key: 'stock', label: 'In stock' },
];
const jackets = [
    { name: 'Heron rain jacket', colour: 'sage green', size: 'M', price: 74, stock: true },
    { name: 'Alder field coat', colour: 'sage green', size: 'L', price: 129, stock: true },
    { name: 'Skerry windbreaker', colour: 'navy', size: 'M', price: 59, stock: false },
    { name: 'Moor quilted vest', colour: 'rust', size: 'M', price: 68, stock: true },
];
const TESTS = {
    colour: (jacket) => jacket.colour === 'sage green',
    size: (jacket) => jacket.size === 'M',
    price: (jacket) => jacket.price < 80,
    stock: (jacket) => jacket.stock,
};

const filters = ref([...ALL]);
const found = computed(() => jackets.filter((jacket) => filters.value.every((filter) => TESTS[filter.key](jacket))));

function remove(key) {
    filters.value = filters.value.filter((filter) => filter.key !== key);
}
</script>

<template>
    <div class="max-w-xl">
        <div class="flex min-h-7 flex-wrap items-center gap-2">
            <RemovableChip v-for="filter in filters" :key="filter.key" :remove-label="`Remove ${filter.label}`" @remove="remove(filter.key)">{{ filter.label }}</RemovableChip>
            <Button v-if="filters.length < ALL.length" size="xs" variant="ghost" @click="filters = [...ALL]">Reset filters</Button>
        </div>
        <div class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ found.length }} of {{ jackets.length }} jackets</div>
        <div v-for="jacket in found" :key="jacket.name" class="mt-1 text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ jacket.name }} · {{ jacket.colour }}, {{ jacket.size }}, € {{ jacket.price }}</div>
    </div>
</template>
