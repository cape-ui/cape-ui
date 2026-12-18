<script setup>
import { computed, ref } from 'vue';
import { SelectMenu } from '@cape-ui/cape-ui/vue';

const states = { open: 'Open', paid: 'Paid', overdue: 'Overdue' };

const invoices = [
    { number: 'INV-2041', customer: 'Brightwater Studio', amount: '€ 1,280.00', state: 'open' },
    { number: 'INV-2040', customer: 'Fennick & Lowe', amount: '€ 460.50', state: 'paid' },
    { number: 'INV-2038', customer: 'Calder Outfitters', amount: '€ 3,915.00', state: 'overdue' },
    { number: 'INV-2035', customer: 'Northgate Bakery', amount: '€ 219.90', state: 'paid' },
    { number: 'INV-2031', customer: 'Harlow Print Works', amount: '€ 742.00', state: 'open' },
];

const state = ref('');
const shown = computed(() => invoices.filter((invoice) => state.value === '' || invoice.state === state.value));
</script>

<template>
    <div class="max-w-md">
        <div class="flex">
            <SelectMenu v-model="state" :options="states" empty-value="" variant="filter" placeholder="Status" all-label="All statuses" />
        </div>
        <div class="mt-3 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="invoice in shown" :key="invoice.number" class="flex items-center gap-3 py-2">
                <span class="w-20 font-mono text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ invoice.number }}</span>
                <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ invoice.customer }}</span>
                <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ states[invoice.state] }}</span>
                <span class="w-24 text-right tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">{{ invoice.amount }}</span>
            </div>
        </div>
    </div>
</template>
