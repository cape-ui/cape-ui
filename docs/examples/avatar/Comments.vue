<script setup>
import { ref } from 'vue';
import { Avatar, Button, TextField } from '@cape-ui/cape-ui/vue';

const comments = ref([
    { author: 'Ines Carvalho', when: '09:12', text: 'The new label size fits the small boxes. Can we order 500?' },
    { author: 'Bastian Krüger', when: '09:40', text: 'Yes. The printer needs the artwork by Thursday.' },
]);
const draft = ref('');

function post() {
    comments.value.push({ author: 'Wren Ashdown', when: 'now', text: draft.value.trim() });
    draft.value = '';
}
</script>

<template>
    <div class="max-w-lg space-y-4">
        <div v-for="comment in comments" :key="comment.when + comment.author" class="flex gap-3">
            <Avatar :name="comment.author" size="sm" />
            <div class="min-w-0 text-sm">
                <div>
                    <span class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ comment.author }}</span>
                    <span class="ml-2 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ comment.when }}</span>
                </div>
                <div class="text-cape-neutral-700 dark:text-cape-neutral-300">{{ comment.text }}</div>
            </div>
        </div>
        <form class="flex items-center gap-3" @submit.prevent="post">
            <Avatar name="Wren Ashdown" size="sm" />
            <TextField v-model="draft" placeholder="Write a reply" class="flex-1" />
            <Button type="submit" variant="primary" :disabled="!draft.trim()">Reply</Button>
        </form>
    </div>
</template>
