<script setup>
import { Badge, Table } from '@cape-ui/cape-ui/vue';

const VARIANTS = { Paid: 'success', Due: 'warning', Overdue: 'danger' };

const invoices = [
    { number: 'INV-2291', customer: 'Sundgren Marine AB', due: '14 Mar', total: '€ 3,480.00', status: 'Paid' },
    { number: 'INV-2292', customer: 'Pellegrin & Fils', due: '21 Mar', total: '€ 912.50', status: 'Due' },
    { number: 'INV-2293', customer: 'Whitlock Surveyors', due: '02 Mar', total: '€ 1,275.00', status: 'Overdue' },
    { number: 'INV-2294', customer: 'Okonjo Textiles', due: '28 Mar', total: '€ 640.00', status: 'Due' },
];
</script>

<template>
    <Table dividers class="max-w-2xl">
        <thead>
            <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Due</th>
                <th>Status</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody class="text-cape-neutral-700 dark:text-cape-neutral-300">
            <tr v-for="invoice in invoices" :key="invoice.number">
                <td class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ invoice.number }}</td>
                <td>{{ invoice.customer }}</td>
                <td>{{ invoice.due }}</td>
                <td><Badge :variant="VARIANTS[invoice.status]">{{ invoice.status }}</Badge></td>
                <td class="text-right tabular-nums">{{ invoice.total }}</td>
            </tr>
        </tbody>
    </Table>
</template>
