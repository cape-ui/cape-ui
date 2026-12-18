<script setup>
import { onMounted } from 'vue';
import { Badge, Combobox, DataTable, SearchInput, SortButton, ViewProfileMenu, useDataTable, useViewProfiles } from '@cape-ui/cape-ui/vue';
import { createOrdersClient, ORDER_STATUSES, ORDER_STATUS_VARIANTS } from '../_support/orders.js';

const DEFAULTS = { q: '', status: '', sort: 'number', dir: 'asc', page: 1, perPage: 5, view: '' };
const SAVED = [{ ref: 'view-1', name: 'Returns, largest first', is_default: false, payload: { status: 'returned', sort: 'total', dir: 'desc' } }];

const http = createOrdersClient({ profiles: SAVED });

const { state, rows, meta, loading, onSearchInput, clearSearch, setFilter, setSort, goToPage, setPerPage, reload, syncUrl, fetchData } =
    useDataTable('/api/orders', { defaults: DEFAULTS, filterKeys: ['status'], clientOnly: ['view'], http });

const views = useViewProfiles({
    state,
    defaults: DEFAULTS,
    keys: ['q', 'status', 'sort', 'dir'],
    storeUrl: '/api/orders/views',
    profileUrl: '/api/orders/views/__REF__',
    initial: SAVED,
    apply: (payload, options = {}) => reload({ resetPage: true, ...options }),
    http,
});

const save = (name) => views.save(name).then(() => syncUrl());
const remove = () => views.remove().then(() => syncUrl());

onMounted(() => views.openDefault() || fetchData());
</script>

<template>
    <DataTable :rows="rows" :meta="meta" :per-page="state.perPage" :per-page-options="[5, 10]" :col-count="3" :skeleton-rows="5" skeleton-cell-class="px-3 py-2" :loading="loading" @page-change="goToPage" @per-page-change="setPerPage">
        <template #toolbar>
            <SearchInput :model-value="state.q" placeholder="Search orders…" @update:model-value="onSearchInput" @clear="clearSearch()" />
            <div class="w-40">
                <Combobox :model-value="state.status" :options="ORDER_STATUSES" empty-value="" placeholder="Status" all-label="All statuses" variant="filter" @update:model-value="(value) => setFilter('status', value)" />
            </div>
            <ViewProfileMenu
                class="ml-auto"
                :profiles="views.profiles.value"
                :active="views.active.value"
                :changed="views.changed.value"
                :dirty="views.dirty.value"
                :busy="views.busy.value"
                @apply="views.open"
                @reset="views.reset"
                @save="save"
                @update="views.replace"
                @rename="views.rename"
                @remove="remove"
                @set-default="views.setDefault(true)"
                @unset-default="views.setDefault(false)"
            />
        </template>

        <template #head>
            <th><SortButton field="number" label="Order" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
            <th>Status</th>
            <th class="text-right"><SortButton field="total" label="Total" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
        </template>

        <tr v-for="row in rows" :key="row.id">
            <td><span class="font-medium">{{ row.number }}</span> · {{ row.customer }}</td>
            <td><Badge :variant="ORDER_STATUS_VARIANTS[row.status]">{{ ORDER_STATUSES[row.status] }}</Badge></td>
            <td class="text-right tabular-nums">{{ row.total.toFixed(2) }} €</td>
        </tr>

        <template #empty>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No orders match this view.</span>
        </template>
    </DataTable>
</template>
