<script setup>
import { ref } from 'vue';
import { Button, Popover, Switch, TextField } from '@cape-ui/cape-ui/vue';

const trigger = ref(null);
const open = ref(false);
const isPublic = ref(false);
const copied = ref(false);

function copy() {
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
}
</script>

<template>
    <Button ref="trigger" variant="secondary" @click="open = !open">Share board</Button>

    <Popover :anchor="trigger" :open="open" :width="320" @close="open = false">
        <div class="flex flex-col gap-3 p-4">
            <label class="flex items-center justify-between gap-3 text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">
                Anyone with the link can view
                <Switch v-model="isPublic" aria-label="Anyone with the link can view" />
            </label>
            <div class="flex items-center gap-2">
                <TextField model-value="https://boards.example/b/sprint-31" readonly :disabled="!isPublic" class="flex-1" />
                <Button variant="primary" :disabled="!isPublic" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</Button>
            </div>
        </div>
    </Popover>
</template>
