<script setup>
import { computed, ref } from 'vue';
import { DataTable, SearchInput, SortButton } from '../../vue/index.js';

const props = defineProps({
    columns: { type: Array, required: true },
    rows: { type: Array, required: true },
    perPage: { type: Number, required: true },
    perPageOptions: { type: Array, default: undefined },
    search: { type: Boolean, default: true },
    searchPlaceholder: { type: String, default: '' },
    emptyLabel: { type: String, default: '' },
});

const query = ref('');
const sort = ref('');
const dir = ref('asc');
const page = ref(1);
const size = ref(props.perPage);

const compare = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;

const matching = computed(() => {
    const term = query.value.trim().toLowerCase();

    return term ? props.rows.filter((row) => row.cells.some((cell) => cell.toLowerCase().includes(term))) : props.rows;
});

const sorted = computed(() => {
    const at = props.columns.findIndex((column) => column.key === sort.value);

    if (at < 0) {
        return matching.value;
    }

    const turn = dir.value === 'asc' ? 1 : -1;

    return [...matching.value].sort((a, b) => turn * compare(a.cells[at], b.cells[at]));
});

const lastPage = computed(() => Math.max(1, Math.ceil(sorted.value.length / size.value)));
const current = computed(() => Math.min(page.value, lastPage.value));
const shown = computed(() => sorted.value.slice((current.value - 1) * size.value, current.value * size.value));

const meta = computed(() => ({
    paginated: true,
    page: current.value,
    lastPage: lastPage.value,
    total: sorted.value.length,
    from: sorted.value.length ? (current.value - 1) * size.value + 1 : 0,
    to: Math.min(current.value * size.value, sorted.value.length),
}));

function find(value) {
    query.value = value;
    page.value = 1;
}

function sortBy(field) {
    dir.value = sort.value === field && dir.value === 'asc' ? 'desc' : 'asc';
    sort.value = field;
    page.value = 1;
}

function resize(value) {
    size.value = Number(value);
    page.value = 1;
}
</script>

<template>
    <DataTable
        :rows="shown"
        :meta="meta"
        :per-page="size"
        :per-page-options="perPageOptions ?? [perPage, perPage * 2, perPage * 5]"
        :col-count="columns.length"
        @page-change="page = $event"
        @per-page-change="resize"
    >
        <template #toolbar>
            <SearchInput v-if="search" :model-value="query" :placeholder="searchPlaceholder" @update:model-value="find" @clear="find('')" />
            <slot name="toolbar" />
        </template>

        <template #head>
            <th v-for="column in columns" :key="column.key" :class="column.numeric ? 'text-right' : 'text-left'">
                <SortButton :field="column.key" :label="column.label" :sort="sort" :dir="dir" @sort="sortBy" />
            </th>
        </template>

        <tr v-for="row in shown" :key="row.id">
            <td v-for="(cell, at) in row.cells" :key="at" :class="columns[at]?.numeric ? 'text-right tabular-nums' : ''">{{ cell }}</td>
        </tr>

        <template #empty><slot name="empty"><p>{{ emptyLabel }}</p></slot></template>
    </DataTable>
</template>
