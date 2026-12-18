<script setup>
import { ref } from 'vue';
import { Button, TextArea } from '@cape-ui/cape-ui/vue';

const replies = ref([{ author: 'Ottilie Brandt', text: 'The second proof still has the old opening hours on page 3.' }]);
const draft = ref('');
const sending = ref(false);

async function send() {
    sending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 700));
    replies.value.push({ author: 'You', text: draft.value.trim() });
    draft.value = '';
    sending.value = false;
}
</script>

<template>
    <div class="max-w-md space-y-3">
        <div v-for="(reply, index) in replies" :key="index" class="text-sm">
            <div class="font-medium text-cape-neutral-900 dark:text-white">{{ reply.author }}</div>
            <div class="whitespace-pre-line text-cape-neutral-600 dark:text-cape-neutral-300">{{ reply.text }}</div>
        </div>
        <TextArea v-model="draft" :rows="1" autoresize :max-rows="6" placeholder="Write a reply, it grows as you type" aria-label="Reply" />
        <div class="flex justify-end">
            <Button variant="primary" size="sm" :loading="sending" :disabled="!draft.trim()" @click="send">Reply</Button>
        </div>
    </div>
</template>
