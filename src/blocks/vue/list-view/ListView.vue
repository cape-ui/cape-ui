<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import {
    Badge,
    Button,
    Card,
    ColumnPicker,
    Combobox,
    DataTable,
    DateRangeField,
    FilterPanel,
    FormField,
    Icon,
    IconButton,
    OptionStrip,
    SearchInput,
    SortButton,
    SortMenu,
    Tabs,
    ViewProfileMenu,
    useAutoMobileMode,
    useColumnPicker,
    useDataTable,
    useFilterPanelDock,
    useTranslator,
    useViewProfiles,
} from '@cape-ui/cape-ui/vue';
import RecordRow from './RecordRow.vue';
import { COLUMNS, SORT_OPTIONS } from './columns.js';

/**
 * A list view that carries its own weight: scopes, search, filters, sort, columns, saved views, cards on small
 * screens, empty state and skeleton. Copy the folder, rename it after the records it lists, and replace the
 * columns, filters and row. What the server has to answer is the datagrid contract.
 */
const props = defineProps({
    title: { type: String, required: true },
    dataUrl: { type: String, required: true },
    /** Saved views; leave both out for a list without them. */
    viewStoreUrl: { type: String, default: '' },
    viewUrl: { type: String, default: '' },
    views: { type: Array, default: () => [] },
    sharedView: { type: Object, default: null },
    /** @type {{ key: string, label: string, count?: number }[]} */
    scopes: { type: Array, default: () => [] },
    /** @type {{ value: string, label: string }[]} */
    statuses: { type: Array, default: () => [] },
    /** The person's stored column choice, as `useColumnPicker` reports it. */
    rememberedColumns: { type: String, default: '' },
    storageKey: { type: String, default: 'records' },
});

const emit = defineEmits(['remember']);

const { t } = useTranslator();

const columns = useColumnPicker(COLUMNS, {
    remembered: props.rememberedColumns,
    remember: (value) => emit('remember', { key: 'columns', value }),
});

const DEFAULTS = {
    scope: props.scopes[0]?.key ?? '',
    q: '',
    sort: 'created_at',
    dir: 'desc',
    page: 1,
    perPage: 30,
    status: '',
    created_from: '',
    created_until: '',
    cols: columns.keys.value.join(','),
    mode: 'table',
    view: '',
};

const FILTER_KEYS = ['status', 'created_from', 'created_until'];

const table = useDataTable(props.dataUrl, {
    defaults: DEFAULTS,
    filterKeys: FILTER_KEYS,
    clientOnly: ['cols', 'mode', 'view'],
});

const { state, rows, meta, loading, error, activeFilterCount, onSearchInput, clearSearch, setFilter, resetFilters, setSort, goToPage, setPerPage, reload, syncUrl, fetchData } = table;

columns.connect(table);

const { root, rootStyle, filtersOpen, panelRendered, docked, toggleFilters } = useFilterPanelDock(`${props.storageKey}.filters`, { panelWidth: 320 });

const { markChosen } = useAutoMobileMode({ state, key: props.storageKey, narrow: 'cards', wide: 'table' });

const hasViews = computed(() => props.viewStoreUrl !== '' && props.viewUrl !== '');

const views = useViewProfiles({
    state,
    defaults: DEFAULTS,
    keys: ['q', ...FILTER_KEYS, 'sort', 'dir', 'perPage', 'cols'],
    storeUrl: props.viewStoreUrl,
    profileUrl: props.viewUrl,
    initial: props.views,
    shared: props.sharedView,
    apply: (payload, options = {}) => reload({ resetPage: true, ...options }),
});

const modes = computed(() => [
    { value: 'table', label: t('Table') },
    { value: 'cards', label: t('Cards') },
]);

const searchOpen = ref(false);
const searchInput = ref(null);

function toggleSearch() {
    searchOpen.value = !searchOpen.value;

    if (searchOpen.value) {
        nextTick(() => searchInput.value?.focus?.());
    }
}

const created = computed(() => ({ from: state.created_from || null, to: state.created_until || null }));

function setCreated(range) {
    state.created_from = range?.from ?? '';
    state.created_until = range?.to ?? '';
    reload({ resetPage: true });
}

async function saveView(name) {
    await views.save(name);
    syncUrl();
}

async function removeView() {
    await views.remove();
    syncUrl();
}

function setScope(scope) {
    state.scope = scope;
    state.page = 1;
    reload();
}

function setMode(mode) {
    state.mode = mode;
    markChosen();
    syncUrl();
    emit('remember', { key: 'mode', value: mode });
}

onMounted(() => {
    if (!hasViews.value || !views.openDefault()) {
        fetchData();
    }
});
</script>

<template>
    <div ref="root" class="cape-view cape-list-view mx-auto flex w-full flex-col gap-4" :style="rootStyle">
        <header class="flex items-center justify-between gap-3">
            <h1 class="text-2xl font-bold tracking-tight text-cape-neutral-950 dark:text-white">{{ title }}</h1>
            <slot name="actions" />
        </header>

        <Tabs v-if="scopes.length" :items="scopes" :model-value="state.scope" @update:model-value="setScope" />

        <div class="flex items-start gap-4">
            <DataTable
                class="min-w-0 flex-1"
                :rows="rows"
                :meta="meta"
                :mode="state.mode"
                :per-page="state.perPage"
                :col-count="columns.span.value"
                :loading="loading"
                :error="error"
                :error-message="t('Could not load the list')"
                floating-footer
                @retry="reload()"
                @page-change="goToPage"
                @per-page-change="setPerPage"
            >
                <template #toolbar>
                    <div class="flex w-full flex-wrap items-center gap-2">
                        <IconButton class="sm:hidden" :label="t('Search')" size="lg" :variant="searchOpen ? 'active' : 'quiet'" :tooltip="false" @click="toggleSearch">
                            <Icon name="cape:solid:search" />
                        </IconButton>

                        <SearchInput
                            ref="searchInput"
                            class="max-sm:order-1 max-sm:basis-full"
                            :class="!searchOpen && 'max-sm:hidden'"
                            :model-value="state.q"
                            :placeholder="t('Search')"
                            :clear-label="t('Clear search')"
                            @update:model-value="onSearchInput"
                            @clear="clearSearch()"
                        />

                        <div v-if="statuses.length" class="w-44 max-sm:hidden">
                            <Combobox
                                :model-value="state.status"
                                :options="statuses"
                                variant="filter"
                                empty-value=""
                                :placeholder="t('Status')"
                                :all-label="t('All statuses')"
                                @update:model-value="setFilter('status', $event)"
                            />
                        </div>

                        <ViewProfileMenu
                            v-if="hasViews"
                            class="ml-auto"
                            :profiles="views.profiles.value"
                            :active="views.active.value"
                            :changed="views.changed.value"
                            :dirty="views.dirty.value"
                            :busy="views.busy.value"
                            @apply="views.open"
                            @reset="views.reset"
                            @save="saveView"
                            @update="views.replace"
                            @rename="views.rename"
                            @remove="removeView"
                            @set-default="views.setDefault(true)"
                            @unset-default="views.setDefault(false)"
                        />

                        <SortMenu :class="hasViews ? '' : 'ml-auto'" :options="SORT_OPTIONS" :sort="state.sort" :dir="state.dir" :label="t('Sort')" @sort="setSort" />

                        <ColumnPicker
                            v-if="state.mode === 'table'"
                            :columns="COLUMNS"
                            :visible="columns.keys.value"
                            :changed="columns.changed.value"
                            :label="t('Columns')"
                            :reset-label="t('Reset columns')"
                            @update="columns.set"
                            @reset="columns.reset"
                        />

                        <span class="relative">
                            <IconButton :label="t('Filters')" size="lg" :variant="filtersOpen ? 'active' : 'quiet'" @click="toggleFilters">
                                <Icon name="cape:solid:filter" />
                            </IconButton>
                            <span
                                v-if="activeFilterCount"
                                class="pointer-events-none absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cape-primary-600 px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-white dark:ring-cape-neutral-900"
                            >{{ activeFilterCount }}</span>
                        </span>

                        <OptionStrip class="max-sm:hidden" variant="segmented" :options="modes" :model-value="state.mode" :aria-label="t('View')" @update:model-value="setMode" />
                    </div>
                </template>

                <template #head>
                    <th v-for="column in columns.visible.value" :key="column.key" class="px-3 py-2" :class="column.align === 'right' ? 'text-right' : 'text-left'">
                        <SortButton v-if="column.sortable" :field="column.key" :label="t(column.label)" :sort="state.sort" :dir="state.dir" @sort="setSort" />
                        <span v-else class="text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">{{ t(column.label) }}</span>
                    </th>
                </template>

                <RecordRow v-for="row in rows" :key="row.id" :row="row" :columns="columns.visible.value" />

                <template #cards>
                    <Card v-for="row in rows" :key="row.id" :interactive="false">
                        <div class="flex items-start justify-between gap-2">
                            <p class="text-sm font-semibold text-cape-neutral-950 dark:text-white">{{ row.number }}</p>
                            <Badge>{{ row.status }}</Badge>
                        </div>
                        <p class="mt-1 text-sm text-cape-neutral-600 dark:text-cape-neutral-300">{{ row.customer }}</p>
                        <p class="mt-3 text-right text-sm tabular-nums text-cape-neutral-950 dark:text-white">{{ row.total }}</p>
                    </Card>
                </template>

                <template #empty>
                    <div class="flex flex-col items-center gap-3 py-10 text-center">
                        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Nothing matches this search.') }}</p>
                        <Button v-if="activeFilterCount || state.q" variant="secondary" size="sm" @click="clearSearch(); resetFilters()">{{ t('Clear search and filters') }}</Button>
                    </div>
                </template>
            </DataTable>

            <FilterPanel
                v-if="panelRendered"
                v-show="filtersOpen"
                :title="t('Filters')"
                :class="docked ? 'w-80 shrink-0' : 'fixed right-4 top-20 z-10 w-80 shadow-xl'"
                @close="toggleFilters"
            >
                <div class="flex flex-col gap-4">
                    <FormField v-if="statuses.length" class="sm:hidden" :label="t('Status')">
                        <Combobox :model-value="state.status" :options="statuses" empty-value="" :placeholder="t('Status')" :all-label="t('All statuses')" @update:model-value="setFilter('status', $event)" />
                    </FormField>
                    <FormField :label="t('Created')">
                        <DateRangeField :model-value="created" :months="1" :placeholder="t('Any time')" @update:model-value="setCreated" />
                    </FormField>
                </div>

                <template #footer>
                    <Button variant="secondary" size="sm" :disabled="!activeFilterCount" @click="resetFilters()">{{ t('Reset filters') }}</Button>
                </template>
            </FilterPanel>
        </div>
    </div>
</template>
