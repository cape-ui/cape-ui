<script setup>
import { ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    { items: [{ label: 'Search', href: '#/search', icon: 'cape:outline:search' }] },
    {
        label: 'Performances',
        icon: 'cape:outline:clipboard-document',
        items: [
            { label: 'Tonight', href: '#/tonight', badge: '17', badgeVariant: 'filled' },
            { label: 'Enquiries', href: '#/enquiries', description: 'desk@playhouse.example' },
            { label: 'Returns', href: '#/returns', badge: '1', badgeVariant: 'filled' },
            { label: 'Seating plans', href: '#/seating-plans' },
        ],
    },
    {
        label: 'Archive',
        icon: 'cape:outline:folder',
        items: [
            { label: 'Seasons', href: '#/seasons' },
            { label: 'Photographs', href: '#/photographs' },
        ],
    },
];

const current = ref('#/tonight');
const closed = ref([]);

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <NavTree
        v-model:closed="closed"
        :groups="groups"
        :current="current"
        collapsible
        list-style="dots"
        highlight-color="neutral"
        headings="muted"
        class="w-64"
        @navigate="open"
    />
</template>
