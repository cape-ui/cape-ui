<script setup>
import { ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    {
        label: 'Bakery',
        items: [
            { label: 'Bread', href: '#/bread' },
            { label: 'Pastries', href: '#/pastries' },
            { label: 'Cakes', href: '#/cakes' },
        ],
    },
];

const current = ref('#/pastries');

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-8">
        <NavTree :groups="groups" :current="current" highlight-color="#d97706" text-color="#d97706" list-style="rings" class="w-56" @navigate="open" />
        <NavTree :groups="groups" :current="current" highlight="solid" highlight-color="#fbbf24" list-style="rings" class="w-56" @navigate="open" />
    </div>
</template>
