<script setup>
import { onMounted } from 'vue';
import { Badge, Combobox, DataTable, SearchInput, SortButton, useDataTable, useViewWidth } from '@cape-ui/cape-ui/vue';
import { createOrdersClient, ORDER_STATUSES, ORDER_STATUS_VARIANTS } from '../_support/orders.js';

const DEFAULTS = { q: '', status: '', sort: 'placed_at', dir: 'desc', page: 1, perPage: 5 };

const { root, rootStyle } = useViewWidth();

const { state, rows, meta, loading, error, onSearchInput, clearSearch, setFilter, setSort, goToPage, setPerPage, reload, fetchData } =
    useDataTable('/api/orders', { defaults: DEFAULTS, filterKeys: ['status'], http: createOrdersClient() });

onMounted(fetchData);
</script>

<template>
    <div ref="root" :style="rootStyle" class="mx-auto w-full">
        <DataTable
            :rows="rows"
            :meta="meta"
            :per-page="state.perPage"
            :per-page-options="[5, 10, 25]"
            :col-count="5"
            :skeleton-rows="5"
            skeleton-cell-class="px-3 py-2"
            :loading="loading"
            :error="error"
            error-message="Could not load orders"
            @retry="reload()"
            @page-change="goToPage"
            @per-page-change="setPerPage"
        >
            <template #toolbar>
                <SearchInput :model-value="state.q" placeholder="Search number, customer or city…" @update:model-value="onSearchInput" @clear="clearSearch()" />
                <div class="w-44">
                    <Combobox :model-value="state.status" :options="ORDER_STATUSES" empty-value="" placeholder="Status" all-label="All statuses" variant="filter" @update:model-value="(value) => setFilter('status', value)" />
                </div>
            </template>

            <template #head>
                <th><SortButton field="number" label="Order" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th><SortButton field="customer" label="Customer" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th><SortButton field="placed_at" label="Placed" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th>Status</th>
                <th class="text-right"><SortButton field="total" label="Total" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
            </template>

            <tr v-for="row in rows" :key="row.id">
                <td class="font-medium">{{ row.number }}</td>
                <td>{{ row.customer }} <span class="text-cape-neutral-500 dark:text-cape-neutral-400">· {{ row.city }}</span></td>
                <td class="tabular-nums">{{ row.placed_at }}</td>
                <td><Badge :variant="ORDER_STATUS_VARIANTS[row.status]">{{ ORDER_STATUSES[row.status] }}</Badge></td>
                <td class="text-right tabular-nums">{{ row.total.toFixed(2) }} €</td>
            </tr>

            <template #empty>
                <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No orders match this search.</p>
            </template>
        </DataTable>
    </div>
</template>
