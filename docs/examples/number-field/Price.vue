<script setup>
import { computed, ref } from 'vue';
import { FormField, NumberField } from '@cape-ui/cape-ui/vue';

const net = ref(64.5);
const vat = ref(20);
const discount = ref(5);

const gross = computed(() => {
    const value = (Number(net.value) || 0) * (1 - (Number(discount.value) || 0) / 100) * (1 + (Number(vat.value) || 0) / 100);

    return value.toLocaleString('en-GB', { style: 'currency', currency: 'EUR' });
});
</script>

<template>
    <div class="flex flex-wrap items-end gap-4">
        <FormField label="Net price" class="w-36">
            <NumberField v-model="net" prefix="€" min="0" step="0.5" />
        </FormField>
        <FormField label="Discount" class="w-28">
            <NumberField v-model="discount" suffix="%" min="0" max="100" />
        </FormField>
        <FormField label="VAT" class="w-28">
            <NumberField v-model="vat" suffix="%" min="0" max="30" />
        </FormField>
        <div class="pb-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            Customer pays <span class="font-semibold tabular-nums text-cape-neutral-900 dark:text-white">{{ gross }}</span>
        </div>
    </div>
</template>
