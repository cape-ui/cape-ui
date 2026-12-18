<script setup>
import { Breadcrumbs } from '@cape-ui/cape-ui/vue';

const items = [
    { label: 'Projects', href: '#/projects' },
    { label: 'Refurbishment of the Old Customs House', href: '#/projects/customs-house' },
    { label: 'Tender documents for the roof and the north façade' },
];
</script>

<template>
    <div class="max-w-xs rounded-cape-card p-4 ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <Breadcrumbs :items="items" @navigate="(item, event) => event.preventDefault()" />
    </div>
</template>
