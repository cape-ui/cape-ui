<script setup>
import { ref } from 'vue';
import { Badge, IconButton, Menu, MenuItem, MenuSeparator, MenuSub } from '@cape-ui/cape-ui/vue';

const folders = ['Inbox', 'Contracts', 'Receipts 2026'];
const documents = ref([
    { id: 1, name: 'Lease agreement Hafenstrasse.pdf', folder: 'Inbox' },
    { id: 2, name: 'Insurance policy 2026.pdf', folder: 'Inbox' },
    { id: 3, name: 'Parking permit.pdf', folder: 'Contracts' },
]);

function duplicate(document) {
    documents.value.push({ ...document, id: Date.now(), name: document.name.replace('.pdf', ' (copy).pdf') });
}

function remove(document) {
    documents.value = documents.value.filter((entry) => entry.id !== document.id);
}
</script>

<template>
    <div class="w-full max-w-md divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="document in documents" :key="document.id" class="flex items-center gap-3 py-1.5">
            <span class="min-w-0 flex-1 truncate text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ document.name }}</span>
            <Badge variant="neutral">{{ document.folder }}</Badge>
            <Menu align="end">
                <template #trigger="{ toggle }">
                    <IconButton :label="`Actions for ${document.name}`" size="sm" variant="quiet" :tooltip="false" @click="toggle">
                        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><circle cx="4" cy="10" r="1.5" /><circle cx="10" cy="10" r="1.5" /><circle cx="16" cy="10" r="1.5" /></svg>
                    </IconButton>
                </template>

                <MenuItem @click="duplicate(document)">Duplicate</MenuItem>
                <MenuSub label="Move to" :value="document.folder">
                    <MenuItem v-for="folder in folders" :key="folder" :checked="document.folder === folder" @click="document.folder = folder">{{ folder }}</MenuItem>
                </MenuSub>
                <MenuSeparator />
                <MenuItem variant="danger" @click="remove(document)">Delete</MenuItem>
            </Menu>
        </div>
        <p v-if="!documents.length" class="py-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No documents left</p>
    </div>
</template>
