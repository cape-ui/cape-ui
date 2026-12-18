<script setup>
import { ref } from 'vue';
import { Button, TreeSelect } from '@cape-ui/cape-ui/vue';

const folders = [
    { id: 1, name: 'Contracts', path: 'Contracts', depth: 0, selectable: true },
    { id: 2, name: 'Suppliers', path: 'Contracts » Suppliers', depth: 1, selectable: true },
    { id: 3, name: 'Customers', path: 'Contracts » Customers', depth: 1, selectable: true },
    { id: 4, name: 'Finance', path: 'Finance', depth: 0, selectable: true },
    { id: 5, name: 'Invoices 2027', path: 'Finance » Invoices 2027', depth: 1, selectable: true },
    { id: 6, name: 'Tax office', path: 'Finance » Tax office', depth: 1, selectable: true },
    { id: 7, name: 'Inbox', path: 'Inbox', depth: 0, selectable: true },
];

const folder = ref(7);
</script>

<template>
    <div class="flex max-w-lg items-center gap-3 rounded-cape-menu border border-cape-neutral-200 px-4 py-3 dark:border-white/10">
        <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Framework agreement, Tidewell Logistics.pdf</p>
            <TreeSelect v-model="folder" :options="folders" :width="320" search-placeholder="Search folders…" empty-label="No folder matches">
                <template #trigger="{ open, segments }">
                    <div class="flex items-center gap-2">
                        <p class="flex-1 truncate text-xs text-cape-neutral-500 dark:text-cape-neutral-400">In {{ segments.join(' / ') }}</p>
                        <Button size="sm" variant="outlined" @click="open">Move…</Button>
                    </div>
                </template>
            </TreeSelect>
        </div>
    </div>
</template>
