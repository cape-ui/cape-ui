<script setup>
import { Kbd } from '@cape-ui/cape-ui/vue';

const shortcuts = [
    { action: 'Open the command palette', keys: ['⌘', 'K'] },
    { action: 'Save the document', keys: ['⌘', 'S'] },
    { action: 'Find and replace', keys: ['⌘', '⇧', 'F'] },
    { action: 'Close the dialog', keys: ['Esc'] },
];
</script>

<template>
    <div class="max-w-sm divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="shortcut in shortcuts" :key="shortcut.action" class="flex items-center justify-between py-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            {{ shortcut.action }}
            <span class="flex gap-1">
                <Kbd v-for="key in shortcut.keys" :key="key" :value="key" />
            </span>
        </div>
    </div>
</template>
