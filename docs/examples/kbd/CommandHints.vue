<script setup>
import { ref } from 'vue';
import { Kbd } from '@cape-ui/cape-ui/vue';

const commands = [
    { key: 'r', label: 'Reply', done: 'Reply started' },
    { key: 'e', label: 'Archive', done: 'Conversation archived' },
    { key: 's', label: 'Snooze until tomorrow', done: 'Snoozed until 08:00' },
];
const result = ref('Nothing chosen yet');

function onKey(event) {
    const command = commands.find((candidate) => candidate.key === event.key.toLowerCase());

    if (command) {
        result.value = command.done;
    }
}
</script>

<template>
    <div class="max-w-xs space-y-2">
        <div class="rounded-cape-menu p-1 ring-1 ring-cape-neutral-200 dark:ring-white/10" @keydown="onKey">
            <button v-for="command in commands" :key="command.key" type="button" class="flex w-full items-center justify-between rounded-cape-control px-2 py-1.5 text-sm text-cape-neutral-700 hover:bg-cape-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 dark:text-cape-neutral-300 dark:hover:bg-white/5" @click="result = command.done">
                {{ command.label }}
                <Kbd>{{ command.key }}</Kbd>
            </button>
        </div>
        <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ result }}</div>
    </div>
</template>
