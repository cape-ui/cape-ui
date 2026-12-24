<script setup>
import { computed, ref, unref } from 'vue';
import { createTableFrame } from '../../core/datagrid/tableFrame.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import Pagination from './Pagination.vue';
import SelectionBar from './SelectionBar.vue';

const props = defineProps({
    /** The rows of the current page. The table draws them through the default slot; it reads the list itself only to tell empty from filled. */
    rows: { type: Array, required: true },
    /** What the pagination shows: `paginated`, `page`, `lastPage`, `total`, `from` and `to`. Without `paginated` there is no pagination bar. */
    meta: { type: Object, default: () => ({}) },
    /** The selection made from these rows. While there are any, a row under the toolbar shows how many, the actions from the `selection` slot and a way to let go of them. */
    selection: { type: Object, default: null },
    /** How many rows a page holds, shown as the current choice in the pagination. */
    perPage: { type: [Number, String], default: 30 },
    /** The page sizes offered in the pagination. Unset, the Pagination's own list applies. */
    perPageOptions: { type: Array, default: undefined },
    /** The number of columns in `head`, conditional ones included, so the loading and empty rows span the full width. */
    colCount: { type: Number, required: true },
    /** Tells the table that data is on its way: placeholders while there are no rows yet, a thin progress line under the rows that are already there. */
    loading: { type: Boolean, default: false },
    /** Shows a red bar with a retry button above the rows and hides the empty state. */
    error: { type: Boolean, default: false },
    /** The text of the error bar. "Could not load data" when unset. */
    errorMessage: { type: String, default: '' },
    /** How many placeholder rows the table shows while loading. */
    skeletonRows: { type: Number, default: 10 },
    /** Classes of the cell around each placeholder bar, to match the padding of the real rows. */
    skeletonCellClass: { type: String, default: '' },
    /** Classes of each placeholder bar, to match the height of the real rows. */
    skeletonBarClass: { type: String, default: 'h-5' },
    /** A hairline between the rows of the table. */
    dividers: { type: Boolean, default: true },
    /** `table` draws rows, `cards` a grid of cards from the `cards` slot, `list` stacked entries from the `list` slot. */
    mode: { type: String, default: 'table' },
    /** The least width of a card as a CSS length; the grid fits as many columns as the room allows. */
    cardsMinWidth: { type: String, default: '260px' },
    /** The gap between cards as a CSS length. */
    cardsGap: { type: String, default: '0.75rem' },
    /** The height of one placeholder card as a CSS length. */
    cardSkeletonHeight: { type: String, default: '240px' },
    /** How many placeholder cards show while loading. */
    cardSkeletonCount: { type: Number, default: 8 },
    /** The height of one placeholder entry in list mode as a CSS length. */
    listSkeletonHeight: { type: String, default: '64px' },
    /** How many placeholder entries show in list mode while loading. */
    listSkeletonCount: { type: Number, default: 10 },
    /** Drops the rounded frame, for a table that sits inside a card or panel which already has one. */
    bleed: { type: Boolean, default: false },
    /**
     * Give the table a height of its own and let the rows scroll inside it, with the toolbar
     * above and the pagination below both staying put. `true` takes the room left on the
     * screen below the table's own top edge; a CSS length or a number of pixels sets it
     * outright, which is how two tables share one screen. Off by default: a list normally
     * scrolls with the page it sits on.
     */
    fixedHeight: { type: [Boolean, String, Number], default: false },
    /**
     * Toolbar and pagination lift off and hover over the rows once they would leave the
     * screen — the page itself keeps scrolling as it always did.
     */
    floatingToolbar: { type: Boolean, default: false },
    /** The pagination lifts off and hovers at the bottom of the window while the end of the table is off screen. */
    floatingFooter: { type: Boolean, default: false },
    /** Media query from which the bars may float. Below it they stay in place. */
    floatingBreakpoint: { type: String, default: '(min-width: 768px)' },
    /**
     * Room a floating bar keeps from the edge of the viewport. An application shell with a
     * sticky header of its own sets `--table-float-top` (and `--table-float-bottom`) once,
     * and every table below it reads that instead — a table cannot see what floats above it,
     * and a bar that guesses ends up behind the header.
     */
    floatTopOffset: { type: Number, default: 12 },
    /** A page change brings the top of the table back on screen when it has scrolled out above. `false` leaves the reader where they are. */
    pageScroll: { type: Boolean, default: true },
    /** Pixels a floating pagination keeps from the bottom of the window. `--table-float-bottom` on a parent wins. */
    floatBottomOffset: { type: Number, default: 12 },
});

const emit = defineEmits([
    /** The retry button in the error bar was clicked. */
    'retry',
    /** A page was asked for in the pagination. Carries the page number. */
    'page-change',
    /** A page size was picked in the pagination. Carries the chosen number of rows. */
    'per-page-change',
]);

const { t } = useTranslator();

const card = ref(null);
const toolbarBox = ref(null);
const footerBox = ref(null);
const body = ref(null);

const { controller, view } = useController(createTableFrame, {
    read: () => props,
    emit,
    elements: {
        card: () => card.value,
        toolbar: () => toolbarBox.value,
        footer: () => footerBox.value,
        body: () => body.value,
    },
});

const isTable = computed(() => view.value.isTable);
const isCards = computed(() => view.value.isCards);
const isList = computed(() => view.value.isList);
const fits = computed(() => view.value.fits);
const selecting = computed(() => Boolean(unref(props.selection?.any)));
</script>

<template>
    <div
        ref="card"
        class="cape-data-table overflow-hidden bg-white dark:bg-cape-neutral-900"
        :class="[
            bleed ? '' : 'rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10',
            fits ? 'flex flex-col' : '',
        ]"
        :style="view.fitStyle"
    >
        <!--
            Toolbar and pagination stay exactly where they are and keep their space. The
            floating copy hovers above them; nothing is taken away, so nothing shifts.
        -->
        <div
            ref="toolbarBox"
            class="sticky top-0 z-20 rounded-t-[inherit] flex min-h-[var(--table-toolbar-h,auto)] w-full flex-wrap items-center gap-2 border-b border-cape-neutral-200 bg-white/80 p-3 backdrop-blur-sm dark:border-white/10 dark:bg-cape-neutral-900/80"
        >
            <!-- The controls above the rows, such as search and filters; drawn a second time in the floating bar with `floating-toolbar`. -->
            <slot name="toolbar" />
        </div>

        <div
            v-if="view.toolbar.up"
            class="pointer-events-none fixed z-20 flex flex-col items-center gap-2"
            :style="view.toolbar.style"
        >
            <div
                class="floating-bar is-top pointer-events-auto flex w-max max-w-full flex-nowrap items-center gap-2 p-3"
                :class="view.toolbar.leaving ? 'is-leaving' : ''"
            >
                <slot name="toolbar" />
            </div>
            <div v-if="selecting" class="floating-bar is-top pointer-events-auto w-max max-w-full" :class="view.toolbar.leaving ? 'is-leaving' : ''">
                <SelectionBar :selection="selection"><slot name="selection" /></SelectionBar>
            </div>
        </div>

        <div v-if="selecting" class="cape-data-table__selection border-b border-cape-neutral-200 bg-cape-primary-50 dark:border-white/10 dark:bg-cape-primary-500/10">
            <SelectionBar :selection="selection">
                <!-- The buttons that act on the ticked rows, in the row under the toolbar. Needs `selection`. -->
                <slot name="selection" />
            </SelectionBar>
        </div>

        <!-- Error banner -->
        <div v-if="error" class="flex items-center justify-between gap-3 border-b border-cape-danger-200 bg-cape-danger-50 px-4 py-2.5 text-sm text-cape-danger-700 dark:border-cape-danger-500/30 dark:bg-cape-danger-500/10 dark:text-cape-danger-300">
            <span>{{ errorMessage || t('Could not load data') }}</span>
            <button type="button" @click="emit('retry')" class="rounded-cape-control bg-cape-danger-100 px-2 py-1 text-xs font-semibold text-cape-danger-800 hover:bg-cape-danger-200 dark:bg-cape-danger-500/20 dark:text-cape-danger-200">{{ t('Retry') }}</button>
        </div>

        <!-- Table body -->
        <div v-if="isTable" ref="body" class="overflow-x-auto" :class="fits ? 'min-h-0 flex-1 overflow-y-auto' : ''">
            <table class="cape-data-table__table min-w-full text-sm" :data-dividers="dividers ? '' : null" :aria-busy="loading">
                <!-- The header keeps the rows out from under it: the tint alone is see-through. -->
                <thead :class="fits ? 'sticky top-0 z-10 bg-white dark:bg-cape-neutral-900' : ''">
                    <tr class="cape-data-table__head border-b border-cape-neutral-200 bg-cape-neutral-50 text-left whitespace-nowrap dark:border-white/10 dark:bg-white/5">
                        <!-- The `<th>` cells of the header row, in table mode; the `<tr>` is supplied. -->
                        <slot name="head" />
                    </tr>
                </thead>
                <tbody>
                    <template v-if="loading && rows.length === 0">
                        <tr v-for="n in skeletonRows" :key="'sk' + n">
                            <td :colspan="colCount" :class="skeletonCellClass">
                                <div class="w-full animate-pulse rounded-cape-control bg-cape-neutral-100 dark:bg-white/5" :class="skeletonBarClass"></div>
                            </td>
                        </tr>
                    </template>

                    <!-- The `<tr>` rows of the current page, in table mode. -->
                    <slot />

                    <tr v-if="!loading && rows.length === 0 && !error">
                        <td :colspan="colCount" class="px-6 py-16 text-center">
                            <!-- Shown when there are no rows, nothing is loading and there is no error. -->
                            <slot name="empty" />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Cards body -->
        <div v-else-if="isCards" ref="body" class="p-3" :class="fits ? 'min-h-0 flex-1 overflow-y-auto' : ''" :aria-busy="loading">
            <template v-if="loading && rows.length === 0">
                <div
                    class="grid"
                    :style="{
                        gridTemplateColumns: `repeat(auto-fill, minmax(${cardsMinWidth}, 1fr))`,
                        gap: cardsGap,
                    }"
                >
                    <div
                        v-for="n in cardSkeletonCount"
                        :key="'ck' + n"
                        class="animate-pulse rounded-cape-card bg-cape-neutral-100 dark:bg-white/5"
                        :style="{ height: cardSkeletonHeight }"
                    ></div>
                </div>
            </template>

            <div
                v-else-if="rows.length > 0"
                class="grid"
                :style="{
                    gridTemplateColumns: `repeat(auto-fill, minmax(${cardsMinWidth}, 1fr))`,
                    gap: cardsGap,
                }"
            >
                <!-- The cards of the current page, in cards mode. -->
                <slot name="cards" />
            </div>

            <div v-else-if="!error" class="px-6 py-16 text-center">
                <slot name="empty" />
            </div>
        </div>

        <!-- List body -->
        <div v-else-if="isList" ref="body" :class="fits ? 'min-h-0 flex-1 overflow-y-auto' : ''" :aria-busy="loading">
            <template v-if="loading && rows.length === 0">
                <div class="divide-y divide-cape-neutral-100 dark:divide-white/5">
                    <div
                        v-for="n in listSkeletonCount"
                        :key="'lk' + n"
                        class="animate-pulse bg-cape-neutral-50 dark:bg-white/5"
                        :style="{ height: listSkeletonHeight }"
                    ></div>
                </div>
            </template>

            <div
                v-else-if="rows.length > 0"
                class="divide-y divide-cape-neutral-100 dark:divide-white/5"
            >
                <!-- The entries of the current page, in list mode. -->
                <slot name="list" />
            </div>

            <div v-else-if="!error" class="px-6 py-16 text-center">
                <slot name="empty" />
            </div>
        </div>

        <!-- Pagination, same lift as the toolbar -->
        <div ref="footerBox">
            <Pagination
                :meta="meta"
                :per-page="perPage"
                :per-page-options="perPageOptions"
                :loading="loading"
                :scroll="pageScroll ? card : false"
                @page-change="controller.changePage"
                @per-page-change="emit('per-page-change', $event)"
            />
        </div>

        <div
            v-if="view.footer.up"
            class="pointer-events-none fixed z-20 flex justify-center"
            :style="view.footer.style"
        >
            <div
                class="floating-bar is-bottom pointer-events-auto w-fit max-w-full overflow-hidden [&>*]:border-t-0 [&>*]:px-5"
                :class="view.footer.leaving ? 'is-leaving' : ''"
            >
                <Pagination
                    :meta="meta"
                    :per-page="perPage"
                    :per-page-options="perPageOptions"
                    :loading="loading"
                    :scroll="pageScroll ? card : false"
                    compact
                    @page-change="controller.changePage"
                    @per-page-change="emit('per-page-change', $event)"
                />
            </div>
        </div>

        <div v-if="loading && rows.length > 0" class="h-0.5 w-full overflow-hidden bg-cape-primary-100 dark:bg-cape-primary-500/20">
            <div class="h-full w-1/3 animate-pulse bg-cape-primary-500"></div>
        </div>
    </div>
</template>

<style>
@reference "tailwindcss";
/* The cape-* utilities come from the package's own tokens, which a component style block does not see by itself. */
@reference "../../css/theme.css";
/* The block is compiled on its own and never sees the host's variant, so it restates the documented class strategy. */
@custom-variant dark (&:where(.dark, .dark *));

/* The order of the layers, stated here as well: where this block reaches the page before the host's stylesheet, `components` would otherwise come first and lose to the reset in `base`. */
@layer theme, base, components, utilities;

/* Zero specificity in the components layer, so any utility class on a cell still wins. */
@layer components {
    :where(.cape-data-table__table > * > tr > :is(th, td)) {
        @apply px-3 py-2 align-middle;
    }
    :where(.cape-data-table__table[data-dividers] > tbody > tr) {
        @apply border-t border-cape-neutral-100 dark:border-white/10;
    }
    /* A row with one cell or a cell across columns is a heading, a detail, a placeholder or a block of its own, not a line of values. */
    @media (hover: hover) {
        :where(.cape-data-table__table > tbody > tr:hover:not(:has(> [colspan], > :only-child))) {
            @apply bg-cape-neutral-50 dark:bg-white/5;
        }
    }
    :where(.cape-data-table__table > tbody > tr:has(.cape-selection-box input:checked)) {
        @apply bg-cape-primary-50 dark:bg-cape-primary-500/10;
    }
    @media (hover: hover) {
        :where(.cape-data-table__table > tbody > tr:hover:has(.cape-selection-box input:checked)) {
            @apply bg-cape-primary-100 dark:bg-cape-primary-500/20;
        }
    }
    :where(.cape-data-table__head) :where(th) {
        @apply text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400;
    }
}
</style>

<style scoped>
/*
    Glass: what is behind shows through, blurred and a shade more colourful. A hairline
    holds its edge, then two shadows lift it — a tight one that seats it and a wide one
    for the distance.
*/
.floating-bar {
    border-radius: 9999px;
    background-color: rgb(255 255 255 / 0.8);
    /* Prefixed first: the minifier keeps the last of the pair, and the standard one is what
       every browser but Safari reads. The other way round the blur is gone from the build. */
    -webkit-backdrop-filter: blur(28px) saturate(180%);
    backdrop-filter: blur(28px) saturate(180%);
    box-shadow:
        0 0 0 1px rgb(0 0 0 / 0.08),
        0 4px 12px -2px rgb(0 0 0 / 0.26),
        0 28px 64px -12px rgb(0 0 0 / 0.62);
    animation: floating-bar-in-top 180ms cubic-bezier(0.2, 0, 0, 1);
}

/*
    The whole selector goes inside :global() — outside it, the descendant part is dropped.
    On a dark page a shadow has nothing left to darken, so the bar needs an edge of its own
    to stand apart from the rows behind it.
*/
:global(.dark .floating-bar) {
    background-color: rgb(17 24 39 / 0.8);
    box-shadow:
        0 0 0 1px rgb(255 255 255 / 0.12),
        0 4px 12px -2px rgb(0 0 0 / 0.7),
        0 28px 64px -12px rgb(0 0 0 / 0.95);
}

/* Each bar arrives from, and leaves towards, the edge it belongs to. */
.floating-bar.is-bottom {
    animation-name: floating-bar-in-bottom;
}

.floating-bar.is-leaving.is-top {
    animation: floating-bar-out-top 160ms ease-in forwards;
}

.floating-bar.is-leaving.is-bottom {
    animation: floating-bar-out-bottom 160ms ease-in forwards;
}

@keyframes floating-bar-in-top {
    from {
        opacity: 0;
        transform: translateY(-6px) scale(0.99);
    }
}

@keyframes floating-bar-in-bottom {
    from {
        opacity: 0;
        transform: translateY(6px) scale(0.99);
    }
}

@keyframes floating-bar-out-top {
    to {
        opacity: 0;
        transform: translateY(-6px) scale(0.99);
    }
}

@keyframes floating-bar-out-bottom {
    to {
        opacity: 0;
        transform: translateY(6px) scale(0.99);
    }
}
</style>
