<script setup>
import { computed, ref } from 'vue';
import { Button, DateRangeField, FormField } from '@cape-ui/cape-ui/vue';

const leave = ref({ from: '2027-02-15', to: '2027-02-19' });
const left = 14;
const answer = ref('');

function day(value) {
    const [year, month, date] = value.split('-').map(Number);

    return new Date(year, month - 1, date);
}

const workingDays = computed(() => {
    if (!leave.value.from || !leave.value.to) {
        return 0;
    }

    let count = 0;

    for (let at = day(leave.value.from); at <= day(leave.value.to); at.setDate(at.getDate() + 1)) {
        count += at.getDay() % 6 === 0 ? 0 : 1;
    }

    return count;
});

function request() {
    answer.value = workingDays.value > left ? `That is ${workingDays.value - left} days more than you have left.` : 'Sent to Felix Amundsen for approval.';
}
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Leave in 2027" :description="`${left} days left this year`">
            <DateRangeField v-model="leave" :months="1" min="2027-01-01" max="2027-12-31" locale="en-GB" placeholder="First – last day" class="w-full" @update:model-value="answer = ''" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :disabled="!workingDays" @click="request">Request {{ workingDays || '' }} days</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ answer }}</span>
        </div>
    </div>
</template>
