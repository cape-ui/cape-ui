<script setup>
import { computed, ref } from 'vue';
import { MultiCombobox } from '@cape-ui/cape-ui/vue';

const brands = { arvo: 'Arvo', bellmont: 'Bellmont', corvane: 'Corvane', dunmore: 'Dunmore', elstra: 'Elstra', fjordline: 'Fjordline', halden: 'Halden' };

const products = [
    { name: 'Trail jacket, moss green', brand: 'fjordline', price: '€ 189.00' },
    { name: 'Merino base layer', brand: 'arvo', price: '€ 74.50' },
    { name: 'Waxed canvas backpack', brand: 'dunmore', price: '€ 129.00' },
    { name: 'Insulated bottle, 0.75 l', brand: 'elstra', price: '€ 32.90' },
    { name: 'Rain shell, slate', brand: 'fjordline', price: '€ 149.00' },
    { name: 'Wool beanie', brand: 'arvo', price: '€ 28.00' },
];

const picked = ref([]);
const shown = computed(() => products.filter((product) => !picked.value.length || picked.value.includes(product.brand)));
</script>

<template>
    <div class="max-w-md">
        <div class="flex items-center gap-3">
            <MultiCombobox v-model="picked" :options="brands" variant="filter" placeholder="Brand" search-placeholder="Search brands…" all-label="All brands" :menu-min-width="240" />
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ shown.length }} of {{ products.length }} products</span>
        </div>
        <div class="mt-3 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="product in shown" :key="product.name" class="flex items-center gap-3 py-2">
                <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ product.name }}</span>
                <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ brands[product.brand] }}</span>
                <span class="w-20 text-right tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">{{ product.price }}</span>
            </div>
        </div>
    </div>
</template>
