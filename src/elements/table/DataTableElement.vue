<script setup>
import { computed, ref } from 'vue';
import LoadedTable from './LoadedTable.vue';
import WrittenTable from './WrittenTable.vue';

const props = defineProps({
    /** The address the rows come from. Without it the table works on the rows written in the page. */
    src: { type: String, default: '' },
    /** How many rows a page holds at first. */
    perPage: { type: Number, default: 5 },
    /** The page sizes offered. Unset, `per-page` and twice and five times as many. */
    perPageOptions: { type: Array, default: undefined },
    /** Whether the toolbar has a search field. */
    search: { type: Boolean, default: true },
    /** Grey text in the empty search field. */
    searchPlaceholder: { type: String, default: '' },
    /** Shown in place of the rows when there are none. */
    emptyLabel: { type: String, default: '' },
    /** The text of the error bar of a table with `src`. "Could not load data" when unset. */
    errorMessage: { type: String, default: '' },
    /** The field a table with `src` is sorted by at first. */
    sort: { type: String, default: '' },
    /** The direction it is sorted in at first, `asc` or `desc`. */
    dir: { type: String, default: 'asc' },
    /** How a table with `src` keeps its state in the address: `true` under plain names, a name of your own in front of them where a page has two tables, `false` not at all. */
    url: { type: [Boolean, String], default: true },
    /** The field of a row that tells it from the others. */
    rowKey: { type: String, default: 'id' },
    /** Puts a box in front of every row. While rows are ticked, a row under the toolbar shows how many and the buttons of the `selection` slot. Ticked rows stay ticked while a person searches, filters and turns pages. */
    selectable: { type: Boolean, default: false },
    /** Puts a button in the toolbar that shows and hides columns. A heading with `optional` starts hidden, one with `locked` always shows. */
    columnPicker: { type: Boolean, default: false },
    /** The columns this person chose before, as `columns-change` told them. */
    rememberedColumns: { type: String, default: '' },
    /** What a table with `src` opens as where it has several patterns: `table`, `cards` or `list`. */
    mode: { type: String, default: 'table' },
    /** The least width of a card as a CSS length; the grid fits as many columns as the room allows. */
    cardsMinWidth: { type: String, default: '260px' },
    /** Where the views a person saves are posted. With it the toolbar has a menu that saves search, filters and sorting under a name. */
    viewsUrl: { type: String, default: '' },
    /** The address of one saved view, with `__REF__` where its reference goes. Unset, `viewsUrl` followed by the reference. */
    viewUrl: { type: String, default: '' },
    /** The views this person saved before, each `{ ref, name, is_default, payload }`. The one marked as default opens with the page. */
    views: { type: Array, default: () => [] },
    /** A view that somebody else saved and passed on as a link, as `views` with `owned` set to `false`. */
    sharedView: { type: Object, default: null },
    /** A hairline between the rows. */
    dividers: { type: Boolean, default: true },
    /** Drops the rounded frame, for a table inside a card that already has one. */
    bleed: { type: Boolean, default: false },
    /** The rows scroll inside the table: `true` fills the room down to the end of the window, a CSS length sets the height. */
    fixedHeight: { type: [Boolean, String, Number], default: false },
    /** The pagination hovers at the bottom of the window while the end of the table is off screen. */
    floatingFooter: { type: Boolean, default: false },
    /** The columns, read from the headings of the `<table>` between the tags. */
    columns: { type: Array, default: () => [] },
    /** The rows, read from the `<table>` between the tags; `cells` holds one text per column. */
    rows: { type: Array, default: () => [] },
    /** The patterns of an entry, read from the `<template>` in the body of the table and those in `cards` and `list`. */
    patterns: { type: Object, default: null },
    /** The fields that filter the rows, read from what carries a `name` in a slot of the element. */
    fields: { type: Array, default: () => [] },
});

const emit = defineEmits([
    /** The server has answered. Carries everything it sent beside `rows` and `meta` too, such as counts. */
    'loaded',
    /** Rows were ticked or unticked. Carries the `selection`. */
    'selection-change',
    /** Other columns were chosen. Carries the choice as a short text, to be kept and given back as `rememberedColumns`. */
    'columns-change',
]);

const loadedTable = ref(null);

const loads = computed(() => props.patterns !== null);

defineExpose({
    /** Asks the server for the rows again, on the page shown now. */
    reload: () => loadedTable.value?.reload(),
    /** Empties the search and every filter. */
    resetFilters: () => loadedTable.value?.resetFilters(),
    /**
     * Which rows are ticked: `count`, `scope`, `ids`, `excludedIds` and the `filter` they were ticked
     * under. With the scope `matching` everything the filter finds is meant, without `excludedIds`.
     */
    selection: computed(() => loadedTable.value?.selected ?? null),
    /** Unticks every row. */
    clearSelection: () => loadedTable.value?.clearSelection(),
    /** What the server sent for the row a node of the page stands in, `null` outside of one. */
    rowOf: (node) => loadedTable.value?.rowOf(node) ?? null,
});
</script>

<template>
    <LoadedTable v-if="loads && src" :key="src" ref="loadedTable" :settings="props" @loaded="emit('loaded', $event)" @selection-change="emit('selection-change', $event)" @columns-change="emit('columns-change', $event)">
        <template #toolbar>
            <!-- Controls beside the search field. With `src`, every field in it that has a `name` filters the rows. -->
            <slot name="toolbar" />
        </template>
        <template #selection>
            <!-- The buttons for the ticked rows, in the row under the toolbar. Needs `selectable`. -->
            <slot name="selection" />
        </template>
        <template v-if="$slots.filters" #filters>
            <!-- More filters, in a panel beside the table that a button in the toolbar opens. Every field with a `name` filters. -->
            <slot name="filters" />
        </template>
        <template v-if="$slots.empty" #empty>
            <!-- Shown in place of the rows when there are none, instead of `emptyLabel`. -->
            <slot name="empty" />
        </template>
    </LoadedTable>
    <WrittenTable v-else-if="!loads" :columns="columns" :rows="rows" :per-page="perPage" :per-page-options="perPageOptions" :search="search" :search-placeholder="searchPlaceholder" :empty-label="emptyLabel" :dividers="dividers" :bleed="bleed" :fixed-height="fixedHeight" :floating-footer="floatingFooter">
        <template #toolbar><slot name="toolbar" /></template>
        <template v-if="$slots.empty" #empty><slot name="empty" /></template>
    </WrittenTable>
</template>
