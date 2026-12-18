<script setup>
import { ref } from 'vue';
import { Button, FormField, SelectField } from '@cape-ui/cape-ui/vue';

const topics = [
    { value: 'delivery', label: 'Delivery is late' },
    { value: 'damaged', label: 'Item arrived damaged' },
    { value: 'invoice', label: 'Question about an invoice' },
    { value: 'other', label: 'Something else' },
];

const topic = ref('');
const error = ref('');
const sent = ref('');

function send() {
    error.value = topic.value === '' ? 'Choose what your request is about.' : '';
    sent.value = error.value ? '' : topics.find((entry) => entry.value === topic.value).label;
}
</script>

<template>
    <form class="flex max-w-xs flex-col items-start gap-3" @submit.prevent="send">
        <FormField label="Topic" required :error="error" class="w-full">
            <SelectField v-model="topic" :options="topics" placeholder="Choose a topic…" class="w-full" @update:model-value="error = ''" />
        </FormField>
        <Button type="submit" variant="cta">Send request</Button>
        <p v-if="sent" class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Request sent: {{ sent }}</p>
    </form>
</template>
