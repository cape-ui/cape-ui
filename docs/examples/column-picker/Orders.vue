<script setup>
import { onMounted, ref } from 'vue';
import { ColumnPicker, DataTable, SearchInput, useColumnPicker, useDataTable } from '@cape-ui/cape-ui/vue';
import { createOrdersClient } from '../_support/orders.js';

const COLUMNS = [
    { key: 'number', label: 'Order', default: true, locked: true },
    { key: 'customer', label: 'Customer', default: true },
    { key: 'city', label: 'City', default: false },
    { key: 'carrier', label: 'Carrier', default: false },
    { key: 'items', label: 'Items', default: true },
    { key: 'total', label: 'Total', default: true },
];

const stored = ref('');

const columns = useColumnPicker(COLUMNS, { remembered: stored.value, remember: (value) => (stored.value = value) });

const DEFAULTS = { q: '', sort: 'number', dir: 'asc', page: 1, perPage: 5, cols: columns.defaultValue };

const table = useDataTable('/api/orders', { defaults: DEFAULTS, initial: { cols: columns.startValue }, clientOnly: ['cols'], http: createOrdersClient() });
const { state, rows, meta, loading, onSearchInput, clearSearch, goToPage, setPerPage } = table;

columns.connect(table);

onMounted(table.fetchData);
</script>

<template>
    <div class="space-y-3">
        <DataTable :rows="rows" :meta="meta" :per-page="state.perPage" :per-page-options="[5, 10]" :col-count="columns.span.value" :skeleton-rows="5" skeleton-cell-class="px-3 py-2" :loading="loading" @page-change="goToPage" @per-page-change="setPerPage">
            <template #toolbar>
                <SearchInput :model-value="state.q" placeholder="Search orders…" @update:model-value="onSearchInput" @clear="clearSearch()" />
                <ColumnPicker class="ml-auto" :columns="COLUMNS" :visible="columns.keys.value" :changed="columns.changed.value" @update="columns.set" @reset="columns.reset" />
            </template>

            <template #head>
                <th v-for="column in columns.visible.value" :key="column.key">{{ column.label }}</th>
            </template>

            <tr v-for="row in rows" :key="row.id">
                <td v-for="column in columns.visible.value" :key="column.key" class="tabular-nums">{{ row[column.key] }}</td>
            </tr>

            <template #empty>
                <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No orders match this search.</span>
            </template>
        </DataTable>
        <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Stored for the next visit: <code>{{ stored || 'nothing, the defaults apply' }}</code></div>
    </div>
</template>
