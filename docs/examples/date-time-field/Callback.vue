<script setup>
import { computed, ref } from 'vue';
import { Button, DateTimeField, FormField } from '@cape-ui/cape-ui/vue';

const moment = ref(null);
const booked = ref('');

const wording = computed(() => (moment.value
    ? new Date(moment.value).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
    : ''));

function book() {
    booked.value = `Mirela Stan from our service team calls you on ${wording.value}.`;
}
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Call me back at" description="Pick a time, or type one such as 14.3.2027 10:30.">
            <DateTimeField v-model="moment" :minute-step="15" locale="en-GB" placeholder="Day and time" class="w-full" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="cta" :disabled="!moment" @click="book">Request call</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ booked || 'No call arranged yet' }}</span>
        </div>
    </div>
</template>
