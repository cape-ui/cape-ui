<script setup>
import { ref } from 'vue';
import { Collapsible } from '@cape-ui/cape-ui/vue';

const questions = [
    { id: 'cancel', label: 'Can I cancel at any time?', answer: 'Yes. The subscription runs until the end of the month you paid for and does not renew after that.' },
    { id: 'seats', label: 'What happens when I add a seat mid-month?', answer: 'The new seat is charged for the remaining days only. From the next invoice on it costs the full price.' },
    { id: 'export', label: 'Can I take my data with me?', answer: 'Every list exports to CSV, and a full archive of the workspace can be requested under Settings.' },
];
const openId = ref('cancel');
</script>

<template>
    <div class="max-w-lg space-y-3">
        <Collapsible
            v-for="question in questions"
            :key="question.id"
            :open="openId === question.id"
            :label="question.label"
            @update:open="openId = $event ? question.id : null"
        >
            {{ question.answer }}
        </Collapsible>
    </div>
</template>
