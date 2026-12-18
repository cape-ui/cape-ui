<script setup>
import { ref } from 'vue';
import { Icon, IconButton } from '@cape-ui/cape-ui/vue';

const invoices = ref([
    { number: 'INV-2041', customer: 'Brightwater Pottery', amount: '€ 1,284.00' },
    { number: 'INV-2042', customer: 'Kessler & Voss Roofing', amount: '€ 367.50' },
    { number: 'INV-2043', customer: 'Lindqvist Cycles', amount: '€ 2,910.20' },
]);
const note = ref('Three open invoices');

function remove(invoice) {
    invoices.value = invoices.value.filter((entry) => entry !== invoice);
    note.value = `${invoice.number} removed`;
}
</script>

<template>
    <div>
        <div class="divide-y divide-cape-neutral-200 dark:divide-white/10">
            <div v-for="invoice in invoices" :key="invoice.number" class="flex items-center gap-3 py-2">
                <span class="w-20 font-mono text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ invoice.number }}</span>
                <span class="min-w-0 flex-1 truncate text-sm text-cape-neutral-900 dark:text-white">{{ invoice.customer }}</span>
                <span class="text-sm tabular-nums text-cape-neutral-700 dark:text-cape-neutral-200">{{ invoice.amount }}</span>
                <div class="flex items-center">
                    <IconButton label="Copy number" @click="note = `${invoice.number} copied`"><Icon name="cape:solid:copy" /></IconButton>
                    <IconButton label="Download PDF" @click="note = `${invoice.number}.pdf downloaded`"><Icon name="cape:solid:download" /></IconButton>
                    <IconButton label="Remove" variant="danger" @click="remove(invoice)"><Icon name="cape:solid:x-mark" /></IconButton>
                </div>
            </div>
        </div>
        <div class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ note }}</div>
    </div>
</template>
