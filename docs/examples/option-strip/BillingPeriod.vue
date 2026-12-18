<script setup>
import { computed, ref } from 'vue';
import { OptionStrip } from '@cape-ui/cape-ui/vue';

const periods = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'biennial', label: 'Two years' },
];

const prices = {
    monthly: { amount: '€ 19.00', note: 'Billed every month, cancel any time.' },
    yearly: { amount: '€ 15.00', note: 'Billed as € 180.00 a year. You save € 48.00.' },
    biennial: { amount: '€ 12.50', note: 'Billed as € 300.00 every two years. You save € 156.00.' },
};

const period = ref('yearly');
const price = computed(() => prices[period.value]);
</script>

<template>
    <div class="flex flex-col items-start gap-3">
        <OptionStrip v-model="period" :options="periods" aria-label="Billing period" />
        <p class="text-2xl font-semibold tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">
            {{ price.amount }} <span class="text-sm font-normal text-cape-neutral-500 dark:text-cape-neutral-400">per month</span>
        </p>
        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ price.note }}</p>
    </div>
</template>
