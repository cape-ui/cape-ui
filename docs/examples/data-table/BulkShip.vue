<script setup>
import { computed, onMounted, ref } from 'vue';
import { Badge, Button, DataTable, SearchInput, SelectionBox, useDataTable, useSelection } from '@cape-ui/cape-ui/vue';
import { createOrdersClient, ORDER_STATUSES, ORDER_STATUS_VARIANTS } from '../_support/orders.js';

const DEFAULTS = { q: '', sort: 'number', dir: 'asc', page: 1, perPage: 5 };

const http = createOrdersClient();

const { state, rows, meta, loading, onSearchInput, clearSearch, goToPage, setPerPage, reload, fetchData } =
    useDataTable('/api/orders', { defaults: DEFAULTS, http });

const selection = useSelection(rows, { matchedTotal: computed(() => meta.value.total) });
const shipping = ref(false);
const report = ref('');

async function shipSelected() {
    shipping.value = true;

    const { data } = await http.send('/api/orders/bulk', 'POST', {
        status: 'shipped',
        scope: selection.scope.value,
        ids: selection.ids.value,
        excludedIds: selection.excludedIds.value,
        filter: { q: state.q },
    });

    shipping.value = false;
    report.value = `${data.data.changed} orders handed to the carrier`;
    selection.clear();
    reload();
}

onMounted(fetchData);
</script>

<template>
    <DataTable :rows="rows" :meta="meta" :per-page="state.perPage" :per-page-options="[5, 10]" :col-count="4" :skeleton-rows="5" skeleton-cell-class="px-3 py-2" :loading="loading" @page-change="goToPage" @per-page-change="setPerPage">
        <template #toolbar>
            <div v-if="selection.any.value" class="flex h-9 flex-wrap items-center gap-3 text-sm">
                <span class="tabular-nums">{{ selection.count.value }} selected</span>
                <Button v-if="selection.allOnPage.value && selection.canSelectMatching.value && !selection.isMatchingScope.value" variant="ghost" size="sm" @click="selection.selectMatching()">
                    Select all {{ selection.matched.value }}
                </Button>
                <Button variant="primary" size="sm" :loading="shipping" @click="shipSelected">Mark as shipped</Button>
                <Button variant="ghost" size="sm" @click="selection.clear()">Clear selection</Button>
            </div>
            <template v-else>
                <SearchInput :model-value="state.q" placeholder="Search orders…" @update:model-value="onSearchInput" @clear="clearSearch()" />
                <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ report }}</span>
            </template>
        </template>

        <template #head>
            <th class="w-10">
                <SelectionBox :checked="selection.allOnPage.value" :indeterminate="selection.someOnPage.value" label="Select page" @change="selection.togglePage()" />
            </th>
            <th>Order</th>
            <th>Carrier</th>
            <th>Status</th>
        </template>

        <tr v-for="row in rows" :key="row.id" :class="selection.has(row.id) ? 'bg-cape-primary-50 dark:bg-cape-primary-500/10' : ''">
            <td class="w-10"><SelectionBox :checked="selection.has(row.id)" :label="`Select ${row.number}`" @change="selection.toggle(row.id)" /></td>
            <td><span class="font-medium">{{ row.number }}</span> · {{ row.customer }}</td>
            <td>{{ row.carrier }}</td>
            <td><Badge :variant="ORDER_STATUS_VARIANTS[row.status]">{{ ORDER_STATUSES[row.status] }}</Badge></td>
        </tr>

        <template #empty>
            <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No orders match this search.</p>
        </template>
    </DataTable>
</template>
