<script setup>
import { ref } from 'vue';
import { ChatPrompt, Checkbox } from '@cape-ui/cape-ui/vue';

const tasks = ref([
    { text: 'Order frames for the Hollis prints', done: false },
    { text: 'Call the venue about the projector', done: true },
]);
const draft = ref('');

function add() {
    tasks.value.unshift({ text: draft.value.trim(), done: false });
    draft.value = '';
}
</script>

<template>
    <div class="max-w-md">
        <ChatPrompt v-model="draft" placeholder="Add a task and press Enter" :max-rows="3" class="px-3" @submit="add">
            <template #leading>
                <svg class="mb-2.5 h-4 w-4 text-cape-neutral-400 dark:text-cape-neutral-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.75 4.25a.75.75 0 0 0-1.5 0v5h-5a.75.75 0 0 0 0 1.5h5v5a.75.75 0 0 0 1.5 0v-5h5a.75.75 0 0 0 0-1.5h-5v-5Z" /></svg>
            </template>
        </ChatPrompt>
        <label v-for="task in tasks" :key="task.text" class="mt-3 flex cursor-pointer items-start gap-3 px-3">
            <Checkbox v-model="task.done" round class="mt-0.5" />
            <span class="whitespace-pre-line text-sm" :class="task.done ? 'text-cape-neutral-500 dark:text-cape-neutral-400 line-through' : 'text-cape-neutral-900 dark:text-white'">{{ task.text }}</span>
        </label>
    </div>
</template>
