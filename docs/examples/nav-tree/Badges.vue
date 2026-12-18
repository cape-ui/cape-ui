<script setup>
import { computed, ref } from 'vue';
import { Button, NavTree } from '@cape-ui/cape-ui/vue';

const waiting = ref(7);
const current = ref('#/inbox');

const groups = computed(() => [
    {
        label: 'Support desk',
        items: [
            { label: 'Inbox', href: '#/inbox', badge: waiting.value ? String(waiting.value) : undefined },
            { label: 'Assigned to me', href: '#/mine', badge: '3' },
            { label: 'Solved', href: '#/solved' },
        ],
    },
    {
        label: 'Knowledge base',
        items: [
            { label: 'Articles', href: '#/articles' },
            { label: 'Answer templates', href: '#/templates', badge: 'New' },
        ],
    },
]);

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-8">
        <NavTree :groups="groups" :current="current" class="w-64" @navigate="open" />
        <div class="flex flex-col items-start gap-2">
            <Button variant="secondary" size="sm" :disabled="waiting === 0" @click="waiting--">Answer a ticket</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ waiting ? `${waiting} tickets waiting` : 'Inbox is empty' }}</span>
        </div>
    </div>
</template>
