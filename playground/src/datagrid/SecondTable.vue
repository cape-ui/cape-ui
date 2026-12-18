<script setup>
import { nextTick, onMounted } from 'vue';
import { DataTable, useDataTable } from '@cape-ui/cape-ui/vue';

const props = defineProps({
    id: { type: String, required: true },
    title: { type: String, required: true },
    url: { type: [Boolean, String], required: true },
    fixedHeight: { type: [Boolean, Number], default: false },
});

const { state, rows, meta, loading, error, goToPage, setPerPage, reload, fetchData } =
    useDataTable('/invoices', { defaults: { sort: 'number', dir: 'asc', page: 1, perPage: 5 }, url: props.url });

// After the main table, whose first request the suite reads.
onMounted(async () => {
    await nextTick();
    fetchData();
});
</script>

<template>
    <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold">{{ title }}</h2>
        <DataTable
            :id="id"
            :rows="rows"
            :meta="meta"
            :per-page="state.perPage"
            :per-page-options="[5, 10]"
            :col-count="2"
            :fixed-height="fixedHeight"
            :loading="loading"
            :error="error"
            @retry="reload()"
            @page-change="goToPage"
            @per-page-change="setPerPage"
        >
            <template #head>
                <th>Number</th>
                <th>Customer</th>
            </template>

            <tr v-for="row in rows" :key="row.id">
                <td class="font-medium">{{ row.number }}</td>
                <td>{{ row.customer }}</td>
            </tr>
        </DataTable>
    </section>
</template>
