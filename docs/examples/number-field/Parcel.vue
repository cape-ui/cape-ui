<script setup>
import { computed, reactive } from 'vue';
import { FormField, NumberField } from '@cape-ui/cape-ui/vue';

const parcel = reactive({ weight: 34, length: 80, girth: 120 });

const weightError = computed(() => {
    if (parcel.weight === null) return 'Enter the weight.';
    if (parcel.weight > 31.5) return 'Parcels over 31.5 kg travel as freight.';

    return parcel.weight <= 0 ? 'The weight must be above zero.' : '';
});
const sizeError = computed(() => ((parcel.length ?? 0) + (parcel.girth ?? 0) > 300 ? 'Length plus girth may not exceed 300 cm.' : ''));
const rate = computed(() => (weightError.value || sizeError.value ? 'No rate yet' : `Standard parcel, € ${(6.9 + parcel.weight * 0.45).toFixed(2)}`));
</script>

<template>
    <div class="max-w-lg">
        <div class="grid gap-4 sm:grid-cols-3">
            <FormField label="Weight" :error="weightError">
                <NumberField v-model="parcel.weight" suffix="kg" min="0.1" max="31.5" step="0.1" />
            </FormField>
            <FormField label="Length" :error="Boolean(sizeError)">
                <NumberField v-model="parcel.length" suffix="cm" min="1" />
            </FormField>
            <FormField label="Girth" :error="sizeError">
                <NumberField v-model="parcel.girth" suffix="cm" min="1" />
            </FormField>
        </div>
        <div class="mt-4 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ rate }}</div>
    </div>
</template>
