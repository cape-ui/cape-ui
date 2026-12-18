<script setup>
import { computed, ref } from 'vue';
import { Table } from '@cape-ui/cape-ui/vue';

const products = [
    { name: 'Oat flat white', sold: 412, revenue: 1689.2 },
    { name: 'Cardamom bun', sold: 388, revenue: 1241.6 },
    { name: 'Filter coffee', sold: 530, revenue: 1325.0 },
    { name: 'Rye sandwich', sold: 147, revenue: 1014.3 },
    { name: 'Cold brew', sold: 96, revenue: 432.0 },
];
const columns = [
    { key: 'name', label: 'Product' },
    { key: 'sold', label: 'Sold', numeric: true },
    { key: 'revenue', label: 'Revenue', numeric: true },
];

const sortBy = ref('sold');
const descending = ref(true);

const sorted = computed(() => {
    const rows = [...products].sort((a, b) => (a[sortBy.value] > b[sortBy.value] ? 1 : -1));

    return descending.value ? rows.reverse() : rows;
});

function sort(key) {
    descending.value = sortBy.value === key ? !descending.value : key !== 'name';
    sortBy.value = key;
}
</script>

<template>
    <Table dividers class="max-w-xl">
        <thead>
            <tr>
                <th v-for="column in columns" :key="column.key" :class="column.numeric ? 'text-right' : ''" :aria-sort="sortBy === column.key ? (descending ? 'descending' : 'ascending') : undefined">
                    <button type="button" class="uppercase tracking-wide hover:text-cape-neutral-900 dark:hover:text-cape-neutral-100" @click="sort(column.key)">
                        {{ column.label }} <span class="inline-block w-2">{{ sortBy === column.key ? (descending ? '↓' : '↑') : '' }}</span>
                    </button>
                </th>
            </tr>
        </thead>
        <tbody class="text-cape-neutral-700 dark:text-cape-neutral-300">
            <tr v-for="product in sorted" :key="product.name">
                <td>{{ product.name }}</td>
                <td class="text-right tabular-nums">{{ product.sold }}</td>
                <td class="text-right tabular-nums">€ {{ product.revenue.toFixed(2) }}</td>
            </tr>
        </tbody>
    </Table>
</template>
