<script setup>
import { ref } from 'vue';
import { HoverCard, Switch } from '@cape-ui/cape-ui/vue';

const previews = ref(true);
const open = ref(false);
const seen = ref(0);

function changed(value) {
    open.value = value;
    seen.value += value ? 1 : 0;
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-6">
        <HoverCard :open="open" :disabled="!previews" side="top" align="center" :width="240" @update:open="changed">
            <span class="rounded-cape-control px-2 py-1 text-sm font-medium text-cape-neutral-900 ring-1 ring-cape-neutral-200 dark:text-cape-neutral-100 dark:ring-white/10">Pricing 2027.xlsx</span>
            <template #content>
                <div class="p-3 text-sm">
                    <p class="font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">Pricing 2027.xlsx</p>
                    <p class="mt-1 text-cape-neutral-600 dark:text-cape-neutral-300">3 sheets, 412 rows. Edited by Kofi Sandberg on 2 December.</p>
                </div>
            </template>
        </HoverCard>
        <label class="flex items-center gap-2 text-sm text-cape-neutral-800 dark:text-cape-neutral-200">
            <Switch v-model="previews" aria-label="Show previews" />
            Show previews
        </label>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Preview {{ open ? 'open' : 'closed' }}, shown {{ seen }} {{ seen === 1 ? 'time' : 'times' }}</span>
    </div>
</template>
