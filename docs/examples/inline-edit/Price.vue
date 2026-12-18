<script setup>
import { ref } from 'vue';
import { InlineEdit } from '@cape-ui/cape-ui/vue';

const cost = 31.4;
const price = ref(49.9);
const saving = ref(false);
const error = ref('');

async function save(next) {
    saving.value = true;
    error.value = '';
    await new Promise((resolve) => setTimeout(resolve, 900));

    if (next === null || next < cost) {
        error.value = `Not saved: below the purchase cost of € ${cost.toFixed(2)}.`;
    } else {
        price.value = next;
    }

    saving.value = false;
}
</script>

<template>
    <div class="max-w-lg rounded-cape-menu border border-cape-neutral-200 p-4 dark:border-white/10">
        <p class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Enamel teapot, 1.2 l, sage</p>
        <p class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Article TP-1204 · 38 in stock</p>
        <div class="mt-3 flex min-h-8 items-center gap-3 text-sm">
            <span class="w-24 shrink-0 text-cape-neutral-500 dark:text-cape-neutral-400">Shop price</span>
            <InlineEdit :value="price" type="decimal" prefix="€" label="Edit shop price" :saving="saving" :error="error" @save="save" @cancel="error = ''">
                <template #display="{ value }">
                    <span class="tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">€ {{ value.toFixed(2) }}</span>
                </template>
            </InlineEdit>
        </div>
    </div>
</template>
