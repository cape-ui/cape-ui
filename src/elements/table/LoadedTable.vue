<script setup>
import { computed, onBeforeUnmount, onMounted, useSlots, watch } from 'vue';
import {
    Button, ColumnPicker, DataTable, FilterPanel, Icon, IconButton, OptionStrip, SearchInput, SelectionBox, SortButton, SortMenu, ViewProfileMenu,
    useAutoMobileMode, useColumnPicker, useDataTable, useFilterPanelDock, useSelection, useToast, useTranslator, useViewProfiles,
} from '../../vue/index.js';
import { filterValueOf, firstFilterValue, setFilterValue } from './filterFields.js';
import { PatternEntry, rowOf } from '../pattern/PatternEntry.js';

// The narrowest a table gets beside its filter panel; with less room the panel hovers over it.
const TABLE_WIDTH = 768;
const PANEL_WIDTH = 320;

defineOptions({ inheritAttrs: false });

const props = defineProps({ settings: { type: Object, required: true } });

const emit = defineEmits(['loaded', 'selection-change', 'columns-change']);

const { settings } = props;
const { t } = useTranslator();
const slots = useSlots();

// ----- State -----

const filters = settings.fields.map((field) => ({ field, name: field.getAttribute('name') }));
const filterKeys = filters.map(({ name }) => name);

const picker = settings.columnPicker
    ? useColumnPicker(settings.columns, { remembered: settings.rememberedColumns, remember: (choice) => emit('columns-change', choice), url: settings.url })
    : null;

const modes = ['table', 'cards', 'list'].filter((mode) => settings.patterns[mode]);

const defaults = {
    q: '',
    ...Object.fromEntries(filters.map(({ field, name }) => [name, firstFilterValue(field)])),
    sort: settings.sort,
    dir: settings.dir,
    page: 1,
    perPage: settings.perPage,
    mode: modes.includes(settings.mode) ? settings.mode : modes[0],
    ...(picker ? { cols: picker.defaultValue } : {}),
    ...(settings.viewsUrl ? { view: '' } : {}),
};

const table = useDataTable(settings.src, {
    defaults,
    filterKeys,
    url: settings.url,
    initial: picker ? { cols: picker.startValue } : {},
    clientOnly: ['mode', 'cols', 'view'],
});
const { state, rows, meta, payload, loading, error, activeFilterCount } = table;

picker?.connect(table);

// ----- Columns and modes -----

const columns = computed(() => settings.columns
    .map((column, at) => ({ ...column, at }))
    .filter((column) => !picker || picker.keys.value.includes(column.key)));

const sortable = settings.columns.filter((column) => column.sort).map((column) => ({ field: column.sort, label: column.label }));

const MODES = {
    table: { label: t('Table'), icon: 'cape:solid:mode-table' },
    cards: { label: t('Cards'), icon: 'cape:solid:mode-cards' },
    list: { label: t('List'), icon: 'cape:solid:mode-list' },
};
const modeChoices = modes.map((mode) => ({ value: mode, label: MODES[mode].label, hint: MODES[mode].label, icon: MODES[mode].icon, hideLabel: true }));

const narrowMode = modes.find((mode) => mode === 'list') ?? modes.find((mode) => mode === 'cards');
const mobile = useAutoMobileMode(modes.length > 1 ? { state, key: settings.src, narrow: narrowMode, remember: true, url: settings.url } : {});

function setMode(mode) {
    state.mode = mode;
    mobile.markChosen();
    mobile.trackWideChoice?.(mode);
    table.syncUrl();
}

const span = computed(() => columns.value.length + (settings.selectable ? 1 : 0));
const narrowed = computed(() => activeFilterCount.value > 0 || state.q !== '');

// ----- Saved views -----

const toast = useToast();

const views = settings.viewsUrl
    ? useViewProfiles({
        state,
        defaults,
        keys: ['q', ...filterKeys, 'sort', 'dir', 'perPage', ...(picker ? ['cols'] : [])],
        plain: picker ? { cols: picker.startValue } : {},
        storeUrl: settings.viewsUrl,
        profileUrl: settings.viewUrl || `${settings.viewsUrl}/__REF__`,
        initial: settings.views,
        shared: settings.sharedView,
        apply: (_, options = {}) => table.reload({ resetPage: true, ...options }),
        onError: (message) => toast.danger(message || t('Could not save this view')),
    })
    : null;

// A view just saved or deleted changes which one the address names, not the rows.
async function saveView(name) {
    await views.save(name);
    table.syncUrl();
}

async function removeView() {
    await views.remove();
    table.syncUrl();
}

// ----- Selection -----

const selection = useSelection(rows, { key: settings.rowKey, matchedTotal: computed(() => meta.value.total ?? 0) });

const filter = computed(() => Object.fromEntries(['q', ...filterKeys].map((key) => [key, state[key]])));

const selected = computed(() => ({
    count: selection.count.value,
    scope: selection.scope.value,
    ids: selection.ids.value,
    excludedIds: selection.excludedIds.value,
    filter: filter.value,
}));

watch(() => [selection.scope.value, selection.ids.value, selection.excludedIds.value], () => emit('selection-change', selected.value));

// "Everything the filter finds" would mean other rows after the filter has changed than the person ticked.
watch(() => JSON.stringify(filter.value), () => selection.any.value && selection.clear());

// ----- Filters -----

const { root, filtersOpen, panelRendered, docked, toggleFilters } = useFilterPanelDock(`${settings.src}.filters`, { baseWidth: TABLE_WIDTH, panelWidth: PANEL_WIDTH });

function takeFilter({ field, name }) {
    const value = filterValueOf(field);

    if (value !== state[name]) {
        table.setFilter(name, value);
    }
}

const listeners = filters.map((filter) => [filter.field, () => takeFilter(filter)]);

listeners.forEach(([field, listener]) => field.addEventListener('change', listener));

// The address may name a filter on arrival and on a step back; the field then has to say so.
watch(() => filterKeys.map((key) => state[key]), () => filters.forEach(({ field, name }) => setFilterValue(field, state[name])), { immediate: true });

watch(payload, (answer) => emit('loaded', answer));

function resetFilters() {
    state.q = defaults.q;
    filterKeys.forEach((key) => {
        state[key] = defaults[key];
    });
    table.reload({ resetPage: true });
}

onMounted(() => views?.openDefault() || table.fetchData());

onBeforeUnmount(() => listeners.forEach(([field, listener]) => field.removeEventListener('change', listener)));

defineExpose({ reload: () => table.reload(), resetFilters, rowOf, selected, clearSelection: selection.clear });
</script>

<template>
    <div ref="root" :class="slots.filters ? 'relative flex w-full items-start gap-4' : 'contents'">
        <DataTable
            v-bind="$attrs"
            :class="slots.filters ? 'min-w-0 flex-1' : ''"
            :rows="rows"
            :meta="meta"
            :mode="state.mode"
            :per-page="state.perPage"
            :per-page-options="settings.perPageOptions ?? [settings.perPage, settings.perPage * 2, settings.perPage * 5]"
            :col-count="span"
            :skeleton-rows="settings.perPage"
            :cards-min-width="settings.cardsMinWidth"
            :loading="loading"
            :error="error"
            :error-message="settings.errorMessage"
            :dividers="settings.dividers"
            :bleed="settings.bleed"
            :fixed-height="settings.fixedHeight"
            :floating-footer="settings.floatingFooter"
            @retry="table.reload()"
            @page-change="table.goToPage"
            @per-page-change="table.setPerPage"
        >
            <template #toolbar>
                <template v-if="selection.any.value">
                    <span class="flex h-cape-control items-center text-sm font-medium tabular-nums">{{ t(':count selected', { count: selection.count.value }) }}</span>
                    <Button v-if="selection.allOnPage.value && selection.canSelectMatching.value && !selection.isMatchingScope.value" variant="ghost" @click="selection.selectMatching()">{{ t('Select all :count', { count: selection.matched.value }) }}</Button>
                    <slot name="selection" />
                    <Button variant="ghost" class="ml-auto" @click="selection.clear()">{{ t('Clear selection') }}</Button>
                </template>
                <template v-else>
                    <SearchInput v-if="settings.search" :model-value="state.q" :placeholder="settings.searchPlaceholder" @update:model-value="table.onSearchInput" @clear="table.clearSearch()" />
                    <slot name="toolbar" />

                    <div v-if="views || picker || slots.filters || modes.length > 1 || (state.mode !== 'table' && sortable.length)" class="ml-auto flex items-center gap-2">
                        <ViewProfileMenu
                            v-if="views"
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
                        <SortMenu v-if="state.mode !== 'table' && sortable.length" :options="sortable" :sort="state.sort" :dir="state.dir" @sort="table.setSort" />
                        <ColumnPicker v-if="picker && state.mode === 'table'" :columns="settings.columns" :visible="picker.keys.value" :changed="picker.changed.value" @update="picker.set" @reset="picker.reset" />
                        <span v-if="slots.filters" class="flex items-center gap-1 text-sm tabular-nums text-cape-primary-600 dark:text-cape-primary-400">
                            {{ activeFilterCount || '' }}
                            <IconButton :label="t('Filters')" size="lg" :variant="filtersOpen ? 'active' : 'quiet'" @click="toggleFilters"><Icon name="cape:solid:filter" /></IconButton>
                        </span>
                        <OptionStrip v-if="modes.length > 1" :model-value="state.mode" :options="modeChoices" variant="segmented" :marker="false" :aria-label="t('View')" @update:model-value="setMode" />
                    </div>
                </template>
            </template>

            <template #head>
                <th v-if="settings.selectable" class="w-10">
                    <SelectionBox :checked="selection.allOnPage.value" :indeterminate="selection.someOnPage.value" :label="t('Select page')" @change="selection.togglePage()" />
                </th>
                <th v-for="column in columns" :key="column.at" :class="column.numeric ? 'text-right' : 'text-left'">
                    <SortButton v-if="column.sort" :field="column.sort" :label="column.label" :sort="state.sort" :dir="state.dir" @sort="table.setSort" />
                    <template v-else>{{ column.label }}</template>
                </th>
            </template>

            <PatternEntry v-for="row in rows" :key="row[settings.rowKey]" :pattern="settings.patterns.table" :row="row" :columns="columns" :chosen="selection.has(row[settings.rowKey])" :actions="{ select: () => selection.toggle(row[settings.rowKey]) }">
                <template v-if="settings.selectable" #before>
                    <td class="w-10"><SelectionBox :checked="selection.has(row[settings.rowKey])" :label="t('Select row')" @change="selection.toggle(row[settings.rowKey])" /></td>
                </template>
            </PatternEntry>

            <template v-for="mode in modes.filter((name) => name !== 'table')" :key="mode" #[mode]>
                <PatternEntry v-for="row in rows" :key="row[settings.rowKey]" :pattern="settings.patterns[mode]" :row="row" :chosen="selection.has(row[settings.rowKey])" :actions="{ select: () => selection.toggle(row[settings.rowKey]) }" />
            </template>

            <template #empty>
                <slot name="empty"><p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ settings.emptyLabel }}</p></slot>
                <Button v-if="narrowed" variant="secondary" size="sm" class="mt-3" @click="resetFilters">{{ t('Reset filters') }}</Button>
            </template>
        </DataTable>

        <FilterPanel v-if="slots.filters && panelRendered" v-show="filtersOpen" class="w-80 max-w-full shrink-0" :class="docked ? '' : 'absolute right-3 top-16 z-10 shadow-xl'" @close="toggleFilters">
            <slot name="filters" />
            <template #footer>
                <Button variant="secondary" size="sm" :disabled="!narrowed" @click="resetFilters">{{ t('Reset filters') }}</Button>
            </template>
        </FilterPanel>
    </div>
</template>
