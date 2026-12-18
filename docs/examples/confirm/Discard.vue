<script setup>
import { computed, ref } from 'vue';
import { Button, ConfirmHost, TextArea, provideConfirm, useConfirm } from '@cape-ui/cape-ui/vue';

provideConfirm();

const confirm = useConfirm();

const saved = ref('Thank you for your order. Your parcel leaves our warehouse within two working days.');
const text = ref(saved.value);
const dirty = computed(() => text.value !== saved.value);

async function discard() {
    const yes = await confirm({
        message: 'Discard your changes to the confirmation email?\nThe saved version stays as it is.',
        confirmLabel: 'Discard changes',
        cancelLabel: 'Keep editing',
    });

    if (yes) {
        text.value = saved.value;
    }
}
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3">
        <TextArea v-model="text" :rows="3" />
        <div class="flex items-center gap-2">
            <Button variant="primary" :disabled="!dirty" @click="saved = text">Save</Button>
            <Button variant="ghost" :disabled="!dirty" @click="discard">Discard</Button>
            <span class="ml-auto text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ dirty ? 'Unsaved changes' : 'Saved' }}</span>
        </div>
    </div>

    <ConfirmHost />
</template>
