<script setup>
import { reactive, ref } from 'vue';
import { Button, FilterPanel, FormField, NumberField, OptionStrip, Tabs } from '@cape-ui/cape-ui/vue';

const tabs = [
    { key: 'stock', label: 'Stock' },
    { key: 'price', label: 'Price' },
];

const tab = ref('stock');
const open = ref(true);
const draft = reactive({ availability: 'all', minStock: null, maxPrice: null });
const applied = ref('Nothing applied yet');

function apply() {
    const parts = [
        draft.availability === 'all' ? '' : draft.availability === 'in' ? 'in stock' : 'sold out',
        draft.minStock ? `at least ${draft.minStock} pieces` : '',
        draft.maxPrice ? `up to ${draft.maxPrice} €` : '',
    ].filter(Boolean);

    applied.value = parts.length ? `Showing products ${parts.join(', ')}` : 'Showing all products';
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-4">
        <FilterPanel v-if="open" title="Product filters" class="w-72 max-w-full shrink-0" @close="open = false">
            <template #tabs>
                <div class="px-4 pt-3"><Tabs v-model="tab" :items="tabs" /></div>
            </template>

            <div v-if="tab === 'stock'" class="space-y-4">
                <OptionStrip v-model="draft.availability" variant="segmented" aria-label="Availability" :options="[{ value: 'all', label: 'All' }, { value: 'in', label: 'In stock' }, { value: 'out', label: 'Sold out' }]" />
                <FormField label="Pieces from"><NumberField v-model="draft.minStock" :min="0" /></FormField>
            </div>
            <FormField v-else label="Price up to"><NumberField v-model="draft.maxPrice" :min="0" suffix="€" /></FormField>

            <template #footer>
                <Button variant="primary" size="sm" @click="apply">Apply filters</Button>
            </template>
        </FilterPanel>

        <div class="flex items-center gap-3 text-sm text-cape-neutral-600 dark:text-cape-neutral-300">
            <Button v-if="!open" variant="secondary" size="sm" @click="open = true">Show filters</Button>
            {{ applied }}
        </div>
    </div>
</template>
