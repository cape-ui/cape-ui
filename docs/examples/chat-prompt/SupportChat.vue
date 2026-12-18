<script setup>
import { ref } from 'vue';
import { ChatPrompt, IconButton } from '@cape-ui/cape-ui/vue';

const messages = ref([{ from: 'them', text: 'Hello, this is Pilar from Meadowlark Rentals. How can I help?' }]);
const draft = ref('');
const waiting = ref(false);

async function send() {
    messages.value.push({ from: 'me', text: draft.value.trim() });
    draft.value = '';
    waiting.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    messages.value.push({ from: 'them', text: 'Thanks, I have noted that on booking MR-1184. Anything else?' });
    waiting.value = false;
}
</script>

<template>
    <div class="max-w-md">
        <div class="mb-3 flex flex-col gap-2">
            <div
                v-for="(message, index) in messages"
                :key="index"
                class="max-w-[85%] whitespace-pre-line rounded-cape-card px-3 py-2 text-sm"
                :class="message.from === 'me'
                    ? 'self-end bg-cape-primary-600 text-white dark:bg-cape-primary-500'
                    : 'self-start bg-cape-neutral-100 text-cape-neutral-900 dark:bg-white/10 dark:text-white'"
            >
                {{ message.text }}
            </div>
            <div v-if="waiting" class="self-start text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Pilar is typing…</div>
        </div>
        <ChatPrompt v-model="draft" placeholder="Write a message" :disabled="waiting" class="px-3" @submit="send">
            <IconButton label="Send" variant="primary" :disabled="!draft.trim() || waiting" @click="send">
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 17a.75.75 0 0 1-.75-.75V5.56L5.3 9.5a.75.75 0 1 1-1.06-1.06l5.23-5.22a.75.75 0 0 1 1.06 0l5.23 5.22a.75.75 0 1 1-1.06 1.06l-3.95-3.94v10.69A.75.75 0 0 1 10 17Z" /></svg>
            </IconButton>
        </ChatPrompt>
    </div>
</template>
