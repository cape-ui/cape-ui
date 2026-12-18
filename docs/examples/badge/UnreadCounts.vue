<script setup>
import { reactive } from 'vue';
import { Badge, Button } from '@cape-ui/cape-ui/vue';

const folders = reactive([
    { name: 'Inbox', unread: 12 },
    { name: 'Support requests', unread: 4 },
    { name: 'Newsletters', unread: 128 },
    { name: 'Archive', unread: 0 },
]);

function newMail() {
    folders[0].unread += 1;
}

function readAll() {
    folders.forEach((folder) => { folder.unread = 0; });
}
</script>

<template>
    <div class="max-w-xs">
        <div class="space-y-1">
            <div v-for="folder in folders" :key="folder.name" class="flex items-center justify-between rounded-cape-control px-2 py-1.5 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
                {{ folder.name }}
                <Badge v-if="folder.unread" :variant="folder.name === 'Inbox' ? 'primary' : 'neutral'" numeric>{{ folder.unread }}</Badge>
            </div>
        </div>
        <div class="mt-3 flex gap-2">
            <Button size="sm" variant="secondary" @click="newMail">Receive a message</Button>
            <Button size="sm" variant="ghost" @click="readAll">Mark all as read</Button>
        </div>
    </div>
</template>
