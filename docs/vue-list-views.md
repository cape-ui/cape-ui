---
description: 'The code of a whole list in Vue: table state, toolbar, selection, columns, saved views and filters.'
---

# List views in Vue

How a list view is put together in Vue: rows from a server, search, filters, sorting, pages,
selection, columns and saved views. How each part behaves, and every setting it takes, is on
the page of its component; this page shows the code.

Each part is a composable from `@cape-ui/cape-ui/vue`:

| Part | Composable | Settings and methods |
| --- | --- | --- |
| Table state | `useDataTable(dataUrl, settings)` | [Table state](/components/data-table?tab=code#table-state) |
| Selection | `useSelection(rows, settings)` | [The selection](/components/data-table?tab=code#the-selection) |
| Column choice | `useColumnPicker(columns, settings)` | [The column choice](/components/column-picker?tab=code#the-column-choice) |
| Saved views | `useViewProfiles(settings)` | [The saved views](/components/view-profile-menu?tab=code#the-saved-views) |
| Place of the filter panel | `useFilterPanelDock(storageKey, settings)` | [Docked or floating](/components/filter-panel?tab=code#docked-or-floating) |
| Automatic list mode | `useAutoMobileMode(settings)` | [Automatic list mode](/components/data-table?tab=code#automatic-list-mode) |
| Width of the view | `useViewWidth(settings)` | [`useViewWidth`](/composables#useviewwidth-options) |

What they return and may change is a ref or a computed, so a template reads a destructured
value as it is and one on an object, such as `selection.count`, with `.value`. `state` is a
reactive object and needs neither.

## Quickstart

A complete list view with search, one filter, sortable columns and pagination. The
application provides an address, here `/api/invoices`, that answers as the
[contract](/contracts/datagrid#rows) describes.

```vue
<!-- InvoiceList.vue -->
<script setup>
import { onMounted } from 'vue';
import { Combobox, DataTable, SearchInput, SortButton, useDataTable, useViewWidth } from '@cape-ui/cape-ui/vue';
import InvoiceRow from './InvoiceRow.vue';

const props = defineProps({
    dataUrl: { type: String, default: '/api/invoices' },
});

const STATUSES = { open: 'Open', paid: 'Paid', overdue: 'Overdue' };

const DEFAULTS = { q: '', status: '', sort: 'created_at', dir: 'desc', page: 1, perPage: 30 };

const { root, rootStyle } = useViewWidth();

const { state, rows, meta, loading, error, onSearchInput, clearSearch, setFilter, setSort, goToPage, setPerPage, reload, fetchData } =
    useDataTable(props.dataUrl, { defaults: DEFAULTS, filterKeys: ['status'] });

onMounted(fetchData);
</script>

<template>
    <div ref="root" :style="rootStyle" class="cape-view mx-auto w-full">
        <DataTable
            :rows="rows"
            :meta="meta"
            :per-page="state.perPage"
            :col-count="4"
            :loading="loading"
            :error="error"
            error-message="Could not load invoices"
            floating-footer
            @retry="reload()"
            @page-change="goToPage"
            @per-page-change="setPerPage"
        >
            <template #toolbar>
                <SearchInput :model-value="state.q" placeholder="Search invoices…" @update:model-value="onSearchInput" @clear="clearSearch()" />
                <Combobox
                    :model-value="state.status"
                    :options="STATUSES"
                    empty-value=""
                    placeholder="Status"
                    all-label="All statuses"
                    variant="filter"
                    @update:model-value="(value) => setFilter('status', value)"
                />
            </template>

            <template #head>
                <th class="px-3 py-2"><SortButton field="number" label="Number" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th class="px-3 py-2"><SortButton field="customer" label="Customer" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th class="px-3 py-2 text-right"><SortButton field="total" label="Total" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                <th class="px-3 py-2">Status</th>
            </template>

            <InvoiceRow v-for="row in rows" :key="row.id" :row="row" />

            <template #empty>
                <p class="text-cape-neutral-500 dark:text-cape-neutral-400">No invoices match your search.</p>
            </template>
        </DataTable>
    </div>
</template>
```

The row component's root is a `<tr>`:

```vue
<!-- InvoiceRow.vue -->
<script setup>
import { Badge } from '@cape-ui/cape-ui/vue';

defineProps({ row: { type: Object, required: true } });
</script>

<template>
    <tr class="border-t border-cape-neutral-100 dark:border-white/10">
        <td class="px-3 py-2 font-medium">{{ row.number }}</td>
        <td class="px-3 py-2">{{ row.customer }}</td>
        <td class="px-3 py-2 text-right tabular-nums">{{ row.total }}</td>
        <td class="px-3 py-2"><Badge :variant="row.status === 'paid' ? 'success' : 'warning'">{{ row.status }}</Badge></td>
    </tr>
</template>
```

Open the page. Typing searches after a short pause, the status filter resets to page one, the
column headers sort, the URL follows every change, and the back button undoes it.

The visible strings in this example are plain text. In an application with translations they
go through its translator; the wording the components bring themselves goes through the `t`
given in the [setup](/installation#translations).

The examples on the [DataTable](/components/data-table) page are complete views as well, with
a server held in memory.

## Table state

```js
import { useDataTable } from '@cape-ui/cape-ui/vue';

const table = useDataTable('/api/invoices', {
    defaults: DEFAULTS,
    filterKeys: ['status', 'brand', 'created_from'],
    filterParams: ['status', 'brand', 'created_from'],
    clientOnly: ['cols', 'mode'],
});
```

Call it in `setup`, and `fetchData()` in `onMounted`. The table lets go of the address bar when
the component unmounts.

## An empty state with a way out

```vue
<template #empty>
    <p class="text-cape-neutral-500 dark:text-cape-neutral-400">No products match your search.</p>
    <Button v-if="activeFilterCount || state.q" variant="secondary" size="sm" class="mt-3" @click="resetFilters(); clearSearch()">
        Clear search
    </Button>
</template>
```

## Cards and lists

With `mode` as a client-only key, the same rows are drawn by another slot:

```vue
<DataTable :mode="state.mode" …>
    <template #cards>
        <Card v-for="row in rows" :key="row.id" :href="row.url">…</Card>
    </template>

    <template #list>
        <InvoiceListRow v-for="row in rows" :key="row.id" :row="row" />
    </template>
</DataTable>
```

## The toolbar

In the [order](/components/data-table?tab=code#toolbar) every list keeps:

```vue
<template #toolbar>
    <SearchInput … />
    <Combobox … />
    <div class="h-5 w-px bg-cape-neutral-200 dark:bg-white/10" role="separator" aria-orientation="vertical"></div>
    <OptionStrip variant="pills" multiple … />

    <ViewProfileMenu class="ml-auto" … />
    <SortMenu :options="sortOptions" :sort="state.sort" :dir="state.dir" @sort="setSort" />
    <ColumnPicker v-if="state.mode === 'table'" … />
    <IconButton label="Filters" size="lg" @click="toggleFilters">
        <Icon name="cape:solid:filter" />
    </IconButton>
    <OptionStrip :model-value="state.mode" variant="segmented" … @update:model-value="setMode" />
</template>
```

`setSort` flips the direction when the active field is picked again, from a `SortButton` in the
header and from the `SortMenu` alike.

## Tabs above the table

```vue
<Tabs
    :model-value="state.tab"
    :items="[
        { key: 'active', label: 'Active', icon: 'o-bolt', count: payload.tabs?.active },
        { key: 'unpaid', label: 'Not paid', icon: 'o-exclamation-triangle', count: payload.tabs?.unpaid },
        { key: 'shipped', label: 'Shipped', icon: 'o-truck', count: payload.tabs?.shipped },
        { key: 'all', label: 'All orders', icon: 'o-archive-box', count: payload.tabs?.all },
    ]"
    @update:model-value="setTab"
/>
```

`setTab` and the counts are described under
[Tabs](/components/data-table?tab=code#tabs).

## Group headers

From `payload.groups`:

```vue
<template v-for="group in payload.groups" :key="group.key">
    <tr class="bg-cape-neutral-50 dark:bg-white/5">
        <td :colspan="colCount" class="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ group.label }} · {{ group.count }} · {{ group.total }}
        </td>
    </tr>
    <OrderRow v-for="row in group.rows" :key="row.id" :row="row" />
</template>
```

From a flag on the row:

```vue
<template v-for="row in rows" :key="row.id">
    <tr v-if="row.group_start">…</tr>
    <OrderRow :row="row" />
</template>
```

## Selection and bulk actions

```js
import { computed } from 'vue';
import { useSelection } from '@cape-ui/cape-ui/vue';

const selection = useSelection(rows, {
    key: 'id',
    matchedTotal: computed(() => meta.value.total),
    filter: () => ({ q: state.q, status: state.status }),
});
```

`rows` is the ref `useDataTable` returns; `matchedTotal` takes a number or a ref, `filter` a ref or a function.
Leave out `matchedTotal` where the server only takes ids: the table then never offers more than the ticked rows.

```vue
<th class="w-10">
    <SelectionBox :checked="selection.allOnPage.value" :indeterminate="selection.someOnPage.value" label="Select page" @change="selection.togglePage()" />
</th>

<td class="w-10">
    <SelectionBox :checked="selection.has(row.id)" :label="`Select ${row.name}`" @change="selection.toggle(row.id)" />
</td>
```

Give the selection to the table and put the actions into its `selection` slot. The row under the
toolbar, the count, "Select all" and "Clear selection" come from the table. The toolbar keeps the search
and the filters; never put a bulk action there:

```vue
<DataTable :rows="rows" :selection="selection" …>
    <template #toolbar>…</template>

    <template #selection>
        <Button variant="danger" @click="removeSelected">Delete selected</Button>
    </template>
</DataTable>
```

The action sends the selection the way it was made:

```js
import { useConfirm, useHttpClient } from '@cape-ui/cape-ui/vue';

const http = useHttpClient();
const confirm = useConfirm();

async function removeSelected() {
    const yes = await confirm({ title: `Delete ${selection.count.value} records?`, variant: 'danger', confirmLabel: 'Delete' });

    if (!yes) {
        return;
    }

    await http.send('/api/invoices/bulk-delete', 'POST', {
        scope: selection.scope.value,
        ids: selection.ids.value,
        excludedIds: selection.excludedIds.value,
        filter: Object.fromEntries(FILTER_KEYS.map((key) => [key, state[key]])),
        q: state.q,
    });

    selection.clear();
    reload();
}
```

## Columns

The column choice is created before the table, because the table's defaults and first state
come from it, and connected afterwards:

```js
import { useColumnPicker, useDataTable } from '@cape-ui/cape-ui/vue';

const columns = useColumnPicker(COLUMNS, {
    remembered: props.rememberedColumns,
    remember: (value) => saveColumns(value),
});

const DEFAULTS = { q: '', sort: 'number', dir: 'desc', page: 1, perPage: 30, cols: columns.defaultValue };

const table = useDataTable(props.dataUrl, {
    defaults: DEFAULTS,
    initial: { cols: columns.startValue },
    clientOnly: ['cols'],
});

columns.connect(table);
```

```vue
<ColumnPicker
    :columns="COLUMNS"
    :visible="columns.keys.value"
    :changed="columns.changed.value"
    @update="columns.set"
    @reset="columns.reset"
/>

<DataTable :col-count="columns.span.value" …>
    <template #head>
        <th v-for="column in columns.visible.value" :key="column.key">{{ column.label }}</th>
    </template>
    …
</DataTable>
```

`remember` stores the choice wherever the application keeps settings:

```js
import { useHttpClient } from '@cape-ui/cape-ui/vue';

const http = useHttpClient();

function saveColumns(value) {
    http.send('/api/preferences/invoices', 'PATCH', { key: 'columns', value });
}
```

## A filter panel

`useFilterPanelDock` takes the place of `useViewWidth` on the outermost element; a view never
calls both. It returns the same `root` and `rootStyle`.

```vue
<script setup>
import { Button, DataTable, FilterPanel, Icon, IconButton, useFilterPanelDock } from '@cape-ui/cape-ui/vue';

const { root, rootStyle, filtersOpen, panelRendered, docked, toggleFilters } =
    useFilterPanelDock('invoices.filters', { panelWidth: 320 });
</script>

<template>
    <div ref="root" :style="rootStyle" class="cape-view mx-auto w-full">
        <div class="flex items-start gap-4">
            <DataTable class="min-w-0 flex-1" …>
                <template #toolbar>
                    …
                    <IconButton label="Filters" size="lg" :variant="filtersOpen ? 'active' : 'quiet'" @click="toggleFilters"><Icon name="cape:solid:filter" /></IconButton>
                </template>
            </DataTable>

            <FilterPanel v-if="panelRendered" v-show="filtersOpen" title="Filters"
                :class="docked ? 'w-80 shrink-0' : 'fixed right-4 top-20 z-10 w-80'" @close="toggleFilters">
                …
                <template #footer>
                    <Button variant="secondary" size="sm" :disabled="!activeFilterCount" @click="resetFilters()">Reset filters</Button>
                </template>
            </FilterPanel>
        </div>
    </div>
</template>
```

## Saved views

```js
import { useDataTable, useToast, useViewProfiles } from '@cape-ui/cape-ui/vue';

const DEFAULTS = { q: '', status: '', sort: 'created_at', dir: 'desc', page: 1, perPage: 30, view: '' };

const { state, reload, fetchData } = useDataTable(props.dataUrl, { defaults: DEFAULTS, clientOnly: ['view'] });

const toast = useToast();

const views = useViewProfiles({
    state,
    defaults: DEFAULTS,
    keys: ['q', 'status', 'sort', 'dir', 'perPage'],
    storeUrl: props.profilesUrl,
    profileUrl: props.profileUrl,
    initial: props.profiles,
    shared: props.sharedProfile,
    apply: (payload, options = {}) => reload({ resetPage: true, ...options }),
    onError: (message) => toast.danger(message || 'Could not save this view'),
});
```

```vue
<ViewProfileMenu
    class="ml-auto"
    :profiles="views.profiles.value"
    :active="views.active.value"
    :changed="views.changed.value"
    :dirty="views.dirty.value"
    :busy="views.busy.value"
    @apply="views.open"
    @reset="views.reset"
    @save="views.save"
    @update="views.replace"
    @rename="views.rename"
    @remove="views.remove"
    @set-default="views.setDefault(true)"
    @unset-default="views.setDefault(false)"
/>
```

To open the person's default view on arrival, call `openDefault()` before the first fetch:

```js
onMounted(() => {
    if (!views.openDefault()) {
        fetchData();
    }
});
```

## Small screens

```vue
<script setup>
import { computed } from 'vue';
import { useAutoMobileMode, useViewWidth } from '@cape-ui/cape-ui/vue';

const { root, rootStyle, availableWidth } = useViewWidth();
const isTight = computed(() => availableWidth.value < 640);

const { markChosen, trackWideChoice } = useAutoMobileMode({ state, key: 'invoices', remember: true });

function setMode(mode) {
    state.mode = mode;
    markChosen();
    trackWideChoice(mode);
    syncUrl();
}
</script>
```

`useViewWidth` also publishes `--table-toolbar-h` for the toolbar through `rootStyle`.
