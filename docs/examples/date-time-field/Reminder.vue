<script setup>
import { reactive } from 'vue';
import { DateTimeField } from '@cape-ui/cape-ui/vue';

const tasks = reactive([
    { title: 'Send the offer to Pellham Cycles', due: '2027-03-04' },
    { title: 'Order new packing tape', due: null },
    { title: 'Review the returns of February', due: '2027-03-11' },
]);

function wording(due) {
    const [year, month, day] = due.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
</script>

<template>
    <div class="max-w-md divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
        <div v-for="task in tasks" :key="task.title" class="flex items-center gap-3 py-1.5">
            <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ task.title }}</span>
            <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ task.due ? `Due ${wording(task.due)}` : 'No due date' }}</span>
            <DateTimeField v-model="task.due" mode="date" variant="button" size="sm" locale="en-GB" :labels="{ open: 'Change due date' }" />
        </div>
    </div>
</template>
