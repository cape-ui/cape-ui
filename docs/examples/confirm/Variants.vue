<script setup>
import { ref } from 'vue';
import { Button, ConfirmHost, provideConfirm, useConfirm } from '@cape-ui/cape-ui/vue';

provideConfirm();

const confirm = useConfirm();
const answer = ref('No answer yet');

async function ask(variant) {
    const yes = await confirm({
        title: variant === 'danger' ? 'Delete the price list?' : 'Send the price list?',
        message: variant === 'danger' ? 'All 214 prices are removed. This cannot be undone.' : 'It goes to 38 retailers by email.',
        confirmLabel: variant === 'danger' ? 'Delete' : 'Send',
        cancelLabel: 'Not now',
        variant,
    });

    answer.value = yes ? 'Confirmed' : 'Cancelled';
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <Named name="primary"><Button variant="outlined" @click="ask('primary')">Ask</Button></Named>
        <Named name="danger"><Button variant="outlined" @click="ask('danger')">Ask</Button></Named>
        <span class="self-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ answer }}</span>
    </div>

    <ConfirmHost />
</template>
