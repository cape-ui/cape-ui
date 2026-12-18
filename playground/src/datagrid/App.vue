<script setup>
import { onMounted } from 'vue';
import { Badge, DataTable, SearchInput, SelectMenu, SortButton, useDataTable, useViewWidth } from '@cape-ui/cape-ui/vue';
import SecondTable from './SecondTable.vue';

const DEFAULTS = { q: '', status: '', sort: 'number', dir: 'asc', page: 1, perPage: 10 };

const STATUS_VARIANTS = { open: 'warning', paid: 'success', void: 'neutral' };

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'paid', label: 'Paid' },
    { value: 'void', label: 'Void' },
];

const { root, rootStyle } = useViewWidth();

const { state, rows, meta, loading, error, onSearchInput, clearSearch, setFilter, setSort, goToPage, setPerPage, reload, fetchData } =
    useDataTable('/invoices', { defaults: DEFAULTS, filterKeys: ['status'] });

onMounted(() => fetchData());
</script>

<template>
    <main ref="root" :style="rootStyle" class="mx-auto flex flex-col gap-4 p-6">
        <h1 class="text-2xl font-bold tracking-tight">Invoices</h1>

        <DataTable
            id="invoices"
            :rows="rows"
            :meta="meta"
            :per-page="state.perPage"
            :per-page-options="[10, 25, 50]"
            :col-count="4"
            :loading="loading"
            :error="error"
            error-message="Could not load invoices"
            @retry="reload()"
            @page-change="goToPage"
            @per-page-change="setPerPage"
        >
            <template #toolbar>
                <div class="flex items-center gap-3">
                    <SearchInput :model-value="state.q" placeholder="Search invoices" clear-label="Clear search" @update:model-value="onSearchInput" @clear="clearSearch()" />
                    <div class="w-48">
                        <SelectMenu :model-value="state.status" :options="statuses" variant="filter" placeholder="Status" empty-value="" @update:model-value="setFilter('status', $event)" />
                    </div>
                </div>
            </template>

            <template #head>
                <th class="text-left"><SortButton field="number" label="Number" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th class="text-left"><SortButton field="customer" label="Customer" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th class="text-left">Status</th>
                <th class="text-right"><SortButton field="total" label="Total" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
            </template>

            <tr v-for="row in rows" :key="row.id">
                <td class="font-medium">{{ row.number }}</td>
                <td>{{ row.customer }}</td>
                <td><Badge :variant="STATUS_VARIANTS[row.status]">{{ row.status }}</Badge></td>
                <td class="text-right tabular-nums">{{ row.total.toFixed(2) }}</td>
            </tr>

            <template #empty><p>No invoices match this search.</p></template>
        </DataTable>

        <SecondTable id="reminders" title="Reminders" url="due" />
        <SecondTable id="archive" title="Archive" :url="false" />
        <SecondTable id="ledger" title="Ledger" :url="false" :fixed-height="230" />
    </main>
</template>
