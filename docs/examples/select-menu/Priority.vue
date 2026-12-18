<script setup>
import { ref } from 'vue';
import { FormField, SelectMenu } from '@cape-ui/cape-ui/vue';

const priorities = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

const answerWithin = { low: 'five working days', normal: 'two working days', high: 'one working day', urgent: 'four hours' };

const priority = ref('normal');
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Priority">
            <SelectMenu v-model="priority" :options="priorities" empty-value="" :clearable="false" :clear-option="false" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">The customer gets an answer within {{ answerWithin[priority] }}.</p>
    </div>
</template>
