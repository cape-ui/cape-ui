<script setup>
import { computed, ref } from 'vue';
import { DateRangeField } from '@cape-ui/cape-ui/vue';

const invoices = [
    { number: 'INV-3007', customer: 'Saltmarsh Ceramics', date: '2027-01-12', amount: '€ 840.00' },
    { number: 'INV-3019', customer: 'Quillon Books', date: '2027-02-03', amount: '€ 1,315.50' },
    { number: 'INV-3034', customer: 'Marrow Street Coffee', date: '2027-03-22', amount: '€ 268.00' },
    { number: 'INV-3052', customer: 'Juniper Lane Florists', date: '2027-04-09', amount: '€ 96.40' },
    { number: 'INV-3071', customer: 'Alder & Finch Interiors', date: '2027-05-27', amount: '€ 2,790.00' },
];

const shortcuts = [
    { label: 'January 2027', from: '2027-01-01', to: '2027-01-31' },
    { label: '1st quarter 2027', from: '2027-01-01', to: '2027-03-31' },
    { label: '2nd quarter 2027', from: '2027-04-01', to: '2027-06-30' },
];

const period = ref({ from: null, to: null });
const shown = computed(() => invoices.filter((invoice) => (!period.value.from || invoice.date >= period.value.from) && (!period.value.to || invoice.date <= period.value.to)));
</script>

<template>
    <div class="max-w-md">
        <div class="flex items-center gap-3">
            <DateRangeField v-model="period" variant="filter" :shortcuts="shortcuts" locale="en-GB" placeholder="Invoice date" />
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ shown.length }} of {{ invoices.length }} invoices</span>
        </div>
        <div class="mt-3 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="invoice in shown" :key="invoice.number" class="flex items-center gap-3 py-2">
                <span class="w-20 font-mono text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ invoice.number }}</span>
                <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ invoice.customer }}</span>
                <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ invoice.date }}</span>
                <span class="w-24 text-right tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">{{ invoice.amount }}</span>
            </div>
        </div>
    </div>
</template>
