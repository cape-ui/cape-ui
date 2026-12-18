<script setup>
import { ref } from 'vue';
import { Badge, Button, ChatPrompt } from '@cape-ui/cape-ui/vue';

const draft = ref('');
const internal = ref(false);
const log = ref([]);

function send() {
    log.value.unshift({ text: draft.value.trim(), internal: internal.value });
    draft.value = '';
}
</script>

<template>
    <div class="max-w-lg">
        <ChatPrompt v-model="draft" :submit-on-enter="false" :max-rows="6" class="px-3" :placeholder="internal ? 'Note for the team, the customer will not see it' : 'Reply to Corvin Ashdown'" @submit="send">
            <template #header>
                <Badge>Ticket 2291</Badge>
                <span class="truncate text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Kettle arrived with a cracked lid</span>
            </template>
            <template #footer>
                <Button size="xs" :variant="internal ? 'secondary' : 'ghost'" :aria-pressed="internal" @click="internal = !internal">Internal note</Button>
                <span class="flex items-center gap-2">
                    <span class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Ctrl + Enter to send</span>
                    <Button type="submit" size="sm" variant="primary" :disabled="!draft.trim()">{{ internal ? 'Add note' : 'Send reply' }}</Button>
                </span>
            </template>
        </ChatPrompt>
        <div v-for="(entry, index) in log" :key="index" class="mt-3 flex items-start gap-1.5 text-sm">
            <span class="font-medium text-cape-neutral-900 dark:text-white">{{ entry.internal ? 'Note' : 'Reply' }}:</span>
            <span class="whitespace-pre-line text-cape-neutral-600 dark:text-cape-neutral-300">{{ entry.text }}</span>
        </div>
    </div>
</template>
