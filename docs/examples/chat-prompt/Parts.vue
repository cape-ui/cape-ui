<script setup>
import { ref } from 'vue';
import { Button, ChatPrompt } from '@cape-ui/cape-ui/vue';

const draft = ref('');
const sent = ref('Nothing sent yet');

function send() {
    sent.value = draft.value.trim() ? `Sent: ${draft.value.trim()}` : sent.value;
    draft.value = '';
}
</script>

<template>
    <div class="grid gap-x-8 gap-y-6 lg:grid-cols-2">
        <div>
            <div class="rounded-cape-card p-2 ring-1 ring-cape-neutral-200 dark:ring-white/10">
                <ChatPrompt v-model="draft" placeholder="Ask about your order" @submit="send">
                    <template #header><div class="px-1 pb-1 text-xs text-cape-neutral-500 dark:text-cape-neutral-400"><code>#header</code> Order 20418</div></template>
                    <template #leading><span class="mb-2 text-xs text-cape-neutral-500 dark:text-cape-neutral-400"><code>#leading</code></span></template>
                    <Button variant="cta" size="sm" @click="send">Send</Button>
                    <template #footer><div class="px-1 pt-1 text-xs text-cape-neutral-500 dark:text-cape-neutral-400"><code>#footer</code> {{ sent }}</div></template>
                </ChatPrompt>
            </div>
        </div>
        <Named name="disabled" wide>
            <div class="rounded-cape-card p-2 ring-1 ring-cape-neutral-200 dark:ring-white/10">
                <ChatPrompt model-value="" placeholder="The assistant is answering" disabled>
                    <Button variant="cta" size="sm" disabled>Send</Button>
                </ChatPrompt>
            </div>
        </Named>
    </div>
</template>
