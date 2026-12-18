<script setup>
import { ref } from 'vue';
import { Breadcrumbs } from '@cape-ui/cape-ui/vue';

const items = [
    { label: 'Customers', href: '#/customers' },
    { label: 'Wholesale' },
    { label: 'Aldermoor Tea Merchants', href: '#/customers/aldermoor' },
    { label: 'Order 60214' },
];

const chosen = ref('');

function open(item, event) {
    event.preventDefault();
    chosen.value = item.label;
}
</script>

<template>
    <div class="flex flex-col gap-3">
        <Breadcrumbs :items="items" @navigate="open" />
        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ chosen ? `Would open “${chosen}”.` : 'Entries with an href are links; “Wholesale” has none and the last entry is the page itself.' }}</p>
    </div>
</template>
