<template>
    <footer class="cape-page-footer flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-cape-neutral-200 px-4 py-6 text-sm text-cape-neutral-500 lg:px-6 dark:border-white/10 dark:text-cape-neutral-400">
        <div class="cape-page-footer__start min-w-0">
            <!-- The start of the footer, such as a note. -->
            <slot />
        </div>
        <div v-if="$slots.end" class="cape-page-footer__end [&_a]:touch-target flex min-w-0 items-center gap-4">
            <!-- The far side, its children laid out in a row; moves below the start when the footer gets narrow. -->
            <slot name="end" />
        </div>
    </footer>
</template>
