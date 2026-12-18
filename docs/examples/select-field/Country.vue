<script setup>
import { computed, ref } from 'vue';
import { FormField, SelectField } from '@cape-ui/cape-ui/vue';

const countries = [
    { value: 'AT', label: 'Austria', shipping: 6.9, days: '3–4' },
    { value: 'BE', label: 'Belgium', shipping: 5.9, days: '2–3' },
    { value: 'DK', label: 'Denmark', shipping: 7.5, days: '3–5' },
    { value: 'DE', label: 'Germany', shipping: 4.9, days: '1–2' },
    { value: 'NL', label: 'Netherlands', shipping: 5.9, days: '2–3' },
    { value: 'SE', label: 'Sweden', shipping: 9.5, days: '4–6' },
];

const country = ref('DE');
const chosen = computed(() => countries.find((entry) => entry.value === country.value));
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Country" description="We deliver to six countries.">
            <SelectField v-model="country" :options="countries" class="w-full" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            Shipping to {{ chosen.label }}: € {{ chosen.shipping.toFixed(2) }}, {{ chosen.days }} working days
        </p>
    </div>
</template>
