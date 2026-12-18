<script setup>
import { ref } from 'vue';
import { Button, RemovableChip, TextField } from '@cape-ui/cape-ui/vue';

const recipients = ref(['ada@larkspur-travel.example', 'joaquin@larkspur-travel.example']);
const draft = ref('');
const sending = ref(false);
const status = ref('');

function add() {
    const address = draft.value.trim();

    if (address.includes('@') && !recipients.value.includes(address)) {
        recipients.value.push(address);
        draft.value = '';
    }
}

async function send() {
    sending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    sending.value = false;
    status.value = `Itinerary sent to ${recipients.value.length} people`;
}
</script>

<template>
    <div class="max-w-lg space-y-3">
        <div class="flex min-h-7 flex-wrap gap-2">
            <RemovableChip v-for="address in recipients" :key="address" :remove-label="`Remove ${address}`" :disabled="sending" @remove="recipients = recipients.filter((other) => other !== address)">{{ address }}</RemovableChip>
        </div>
        <form class="flex gap-2" @submit.prevent="add">
            <TextField v-model="draft" type="email" placeholder="name@company.example" class="flex-1" />
            <Button type="submit" variant="secondary">Add</Button>
            <Button variant="cta" :loading="sending" :disabled="!recipients.length" @click="send">Send itinerary</Button>
        </form>
        <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ status || 'Press Enter to add an address' }}</div>
    </div>
</template>
