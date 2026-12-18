<script setup>
import { ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    {
        label: 'Sales',
        items: [
            { label: 'Quotes', href: '#/quotes' },
            { label: 'Orders', href: '#/orders' },
            { label: 'Invoices', href: '#/invoices' },
        ],
    },
    {
        label: 'Warehouse',
        items: [
            { label: 'Goods in', href: '#/goods-in' },
            { label: 'Picking lists', href: '#/picking-lists' },
            { label: 'Stocktaking', href: '#/stocktaking' },
        ],
    },
    {
        label: 'Settings',
        items: [
            { label: 'Team', href: '#/team' },
            { label: 'Tax rates', href: '#/tax-rates' },
            { label: 'Printers', href: '#/printers' },
        ],
    },
];

const current = ref('#/picking-lists');

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <NavTree :groups="groups" :current="current" collapsible label="Main menu" class="w-64" @navigate="open" />
</template>
