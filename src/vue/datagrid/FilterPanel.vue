<script setup>
import Icon from '../icons/Icon.vue';
import { Comment, computed, useSlots } from 'vue';
import IconButton from '../actions/IconButton.vue';
import { useTranslator } from '../context/translator.js';

defineProps({
    /** The heading of the panel. "Filters" when unset. */
    title: { type: String, default: '' },
});

const emit = defineEmits([
    /** The minimise button in the header was clicked. */
    'close',
]);
const { t } = useTranslator();
const slots = useSlots();

const hasFooter = computed(() => (slots.footer?.() ?? []).some((node) => node.type !== Comment));
const hasTabs = computed(() => (slots.tabs?.() ?? []).some((node) => node.type !== Comment));
</script>

<template>
    <aside class="cape-filter-panel flex flex-col overflow-hidden rounded-cape-card bg-white ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10">
        <div class="flex h-[var(--filter-panel-header-h,3.25rem)] shrink-0 items-center justify-between gap-2 border-b border-cape-neutral-200 px-4 dark:border-white/10">
            <h2 class="truncate text-sm font-semibold text-cape-neutral-900 dark:text-white">{{ title || t('Filters') }}</h2>
            <IconButton :label="t('Minimize')" :tooltip="false" @click="emit('close')">
                <Icon name="cape:solid:x-mark" />
            </IconButton>
        </div>

        <div v-if="hasTabs" class="shrink-0">
            <!-- A strip above the scrolling body, such as tabs. -->
            <slot name="tabs" />
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto p-4">
            <!-- The filters, in the scrolling body. -->
            <slot />
        </div>

        <div v-if="hasFooter" class="border-t border-cape-neutral-200 px-4 py-3 dark:border-white/10">
            <!-- A row below the body, such as the buttons that apply or reset the filters. -->
            <slot name="footer" />
        </div>
    </aside>
</template>
