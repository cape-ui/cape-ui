<script setup>
import Icon from '../icons/Icon.vue';

defineProps({
    /** The text of the button, also its accessible name. On small screens only the icon shows. */
    label: { type: String, required: true },
    /** The hint at the end of the button. Empty leaves it out. */
    shortcut: { type: String, default: '' },
});

defineEmits([
    /** The button was clicked; opening the search and binding the shortcut key are up to you. */
    'open',
]);
</script>

<template>
    <button
        type="button"
        class="cape-search-trigger flex h-cape-control w-full items-center gap-2 rounded-cape-control bg-cape-neutral-50 px-3 text-sm text-cape-neutral-500 inset-ring inset-ring-cape-neutral-200 transition-colors hover:bg-cape-neutral-100 max-sm:justify-center max-sm:px-0 dark:bg-white/5 dark:text-cape-neutral-400 dark:inset-ring-white/10 dark:hover:bg-white/10"
        :aria-label="label"
        @click="$emit('open')"
    >
        <Icon name="cape:solid:search" class="size-4 shrink-0" />
        <span class="max-sm:hidden">{{ label }}</span>
        <kbd v-if="shortcut" data-allow-mismatch="text" class="ms-auto rounded-md pointer-coarse:hidden px-1.5 py-0.5 font-sans text-xs text-cape-neutral-500 dark:text-cape-neutral-400 ring-1 ring-cape-neutral-200 max-sm:hidden dark:ring-white/10">{{ shortcut }}</kbd>
    </button>
</template>
