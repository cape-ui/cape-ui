<script setup>
defineOptions({ inheritAttrs: false });

defineProps({
    /** Draws a line under every row. */
    dividers: { type: Boolean, default: false },
    /** Keeps the header row in view while the rows scroll under it. */
    stickyHeader: { type: Boolean, default: false },
    /** Shows line breaks inside a cell as written and aligns the cells to the top. */
    keepLineBreaks: { type: Boolean, default: false },
});
</script>

<template>
    <!-- A region that scrolls would hold the sticky header, so there the container around it scrolls both ways. -->
    <div class="cape-table__region" :class="stickyHeader ? '' : 'overflow-x-auto overflow-y-hidden'">
        <table
            v-bind="$attrs"
            class="cape-table"
            :data-dividers="dividers || null"
            :data-sticky-header="stickyHeader || null"
            :data-keep-line-breaks="keepLineBreaks || null">
            <!-- The native `thead`, `tbody`, `tr`, `th` and `td`, written by you. -->
            <slot />
        </table>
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
    :where(.cape-table) {
        @apply w-full text-sm;
    }
    :where(.cape-table) :where(th) {
        @apply whitespace-nowrap px-3 py-2 text-start align-middle text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400;
    }
    :where(.cape-table) :where(th button) {
        @apply touch-target;
    }
    :where(.cape-table) :where(td) {
        @apply whitespace-nowrap px-3 py-2 align-middle;
    }

    :where(.cape-table[data-dividers]) :where(th, td) {
        @apply border-b border-cape-neutral-200 dark:border-white/10;
    }
    :where(.cape-table[data-dividers] > :last-child > tr:last-child > :is(th, td)) {
        @apply border-b-0;
    }

    /* Collapsed borders stay behind when a sticky cell moves, so the header's divider would scroll away. */
    :where(.cape-table[data-sticky-header]) {
        @apply border-separate border-spacing-0;
    }
    :where(.cape-table[data-sticky-header]) :where(thead th) {
        @apply sticky top-0 z-[1] bg-white dark:bg-cape-neutral-900;
    }

    :where(.cape-table[data-keep-line-breaks]) :where(th, td) {
        @apply whitespace-pre align-top;
    }
}
</style>
