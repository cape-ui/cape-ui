<script setup>
import { ref } from 'vue';
import { Tabs } from '@cape-ui/cape-ui/vue';

const tab = ref('changes');

const items = [
    { key: 'conversation', label: 'Conversation', count: 8 },
    { key: 'changes', label: 'Changes', count: 5 },
    { key: 'checks', label: 'Checks' },
];

const TEXT = {
    conversation: 'Eight comments, the last one from Ilse Brandvold two hours ago.',
    changes: 'Five files changed: 126 lines added, 41 removed.',
    checks: 'All checks have passed.',
};
</script>

<template>
    <div class="max-w-xl">
        <Tabs v-model="tab" :items="items">
            <template #count="{ item }">
                {{ item.count }}<template v-if="item.key === 'changes'">
                    · <span class="text-cape-success-600 dark:text-cape-success-400">+126</span>
                    <span class="text-cape-danger-600 dark:text-cape-danger-400">−41</span>
                </template>
            </template>
        </Tabs>
        <div class="px-3 pt-4 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">{{ TEXT[tab] }}</div>
    </div>
</template>
