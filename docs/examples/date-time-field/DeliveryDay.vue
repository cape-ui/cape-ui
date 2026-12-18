<script setup>
import { ref } from 'vue';
import { DateTimeField, FormField } from '@cape-ui/cape-ui/vue';

const day = ref('2027-06-16');

const shortcuts = [
    { label: 'Earliest', value: '2027-06-14' },
    { label: 'End of the week', value: '2027-06-18' },
    { label: 'Latest', value: '2027-06-30' },
];
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Delivery day" description="The sofa is ready from 14 June; we hold it until the end of the month.">
            <DateTimeField v-model="day" mode="date" min="2027-06-14" max="2027-06-30" :shortcuts="shortcuts" locale="en-GB" placeholder="Choose a day" class="w-full" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ day ? `Sent to the carrier as ${day}` : 'No day chosen, the carrier will get in touch' }}</p>
    </div>
</template>
