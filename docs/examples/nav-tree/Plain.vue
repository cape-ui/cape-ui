<script setup>
import { ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    {
        label: 'Kitchen',
        items: [
            { label: 'Recipes', href: '#/recipes' },
            { label: 'Suppliers', href: '#/suppliers' },
            { label: 'Stock', href: '#/stock' },
        ],
    },
    {
        label: 'Front of house',
        items: [
            { label: 'Reservations', href: '#/reservations' },
            { label: 'Menu cards', href: '#/menu-cards' },
        ],
    },
];

const current = ref('#/suppliers');

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <NavTree :groups="groups" :current="current" class="w-64" @navigate="open" />
</template>
