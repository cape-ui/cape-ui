<script setup>
defineProps({
    /** The element the wrapper renders as. */
    as: { type: String, default: 'div' },
});
</script>

<template>
    <component :is="as" class="cape-prose text-base leading-7 text-cape-neutral-700 dark:text-cape-neutral-300">
        <!-- Plain HTML to style as an article, such as rendered Markdown; areas inside `data-prose-reset` are left alone. -->
        <slot />
    </component>
</template>

<style>
@reference "tailwindcss";
/* The cape-* utilities come from the package's own tokens, which a component style block does not see by itself. */
@reference "../../css/theme.css";
/* The block is compiled on its own and never sees the host's variant, so it restates the documented class strategy. */
@custom-variant dark (&:where(.dark, .dark *));

/* Outside every layer on purpose: a rule in the components layer loses to the host's reset whenever this block is loaded before the host's stylesheet. */
/* Whatever sits inside `data-prose-reset` or `.not-prose` keeps its own look: a component, a live example. */
:where(.cape-prose) :where(:not(:where([data-prose-reset], .not-prose, [data-prose-reset] *, .not-prose *))) {
    &:where(h1, h2, h3, h4) {
        @apply scroll-mt-20 text-cape-neutral-950 dark:text-white;
    }
    &:where(h1) {
        @apply mb-4 text-3xl font-bold leading-tight tracking-tight;
    }
    &:where(h2) {
        @apply mt-10 mb-3 text-xl font-semibold leading-snug tracking-tight;
    }
    &:where(h3) {
        @apply mt-8 mb-2 text-lg font-semibold leading-snug;
    }
    &:where(h4) {
        @apply mt-6 mb-2 text-base font-semibold;
    }
    &:where(p) {
        @apply my-4;
    }
    &:where(ul, ol) {
        @apply my-4 pl-6;
    }
    &:where(ul) {
        @apply list-disc;
    }
    &:where(ol) {
        @apply list-decimal;
    }
    &:where(li) {
        @apply my-1.5 marker:text-cape-neutral-400 dark:marker:text-cape-neutral-500;
    }
    &:where(li > ul, li > ol) {
        @apply my-1.5;
    }
    &:where(a) {
        @apply font-medium text-cape-primary-600 underline decoration-cape-primary-600/40 underline-offset-2 hover:decoration-cape-primary-600 dark:text-cape-primary-400 dark:decoration-cape-primary-400/40 dark:hover:decoration-cape-primary-400;
    }
    &:where(strong) {
        @apply font-semibold text-cape-neutral-900 dark:text-white;
    }
    &:where(code):not(:where(pre *)) {
        @apply wrap-break-word rounded-md bg-cape-neutral-100 px-1.5 py-0.5 font-mono text-[0.875em] text-cape-neutral-800 dark:bg-white/10 dark:text-cape-neutral-200;
    }
    &:where(pre) {
        @apply my-5 scheme-dark overflow-x-auto rounded-cape-card bg-cape-neutral-900 p-4 font-mono text-[13px] leading-6 text-cape-neutral-100 ring-1 ring-cape-neutral-900 dark:bg-cape-neutral-950 dark:text-cape-neutral-100 dark:ring-white/10;
    }
    &:where(blockquote) {
        @apply my-5 border-l-2 border-cape-neutral-300 pl-4 text-cape-neutral-600 dark:border-white/20 dark:text-cape-neutral-400;
    }
    &:where(hr) {
        @apply my-8 border-t border-cape-neutral-200 dark:border-white/10;
    }
    &:where(table) {
        @apply my-5 w-full border-collapse text-left text-sm leading-6 max-sm:block max-sm:overflow-x-auto;
    }
    &:where(th) {
        @apply border-b border-cape-neutral-300 px-3 py-2 font-semibold text-cape-neutral-900 dark:border-white/20 dark:text-white;
    }
    &:where(td) {
        @apply border-b border-cape-neutral-200 px-3 py-2 align-top dark:border-white/10;
    }
    &:where(img) {
        @apply my-5 h-auto max-w-full rounded-cape-card;
    }
}

:where(.cape-prose) > :where(.cape-code-block, .cape-page-links) {
    @apply my-5;
}
:where(.cape-prose) > :where(:first-child) {
    @apply mt-0;
}
:where(.cape-prose) > :where(:last-child) {
    @apply mb-0;
}
</style>
