<script setup>
import { reactive } from 'vue';
import { DateTimeField } from '@cape-ui/cape-ui/vue';

const value = reactive({ datetime: '2027-06-16T14:30', date: '2027-06-16', time: '14:30' });
</script>

<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
            <Named v-for="mode in ['datetime', 'date', 'time']" :key="mode" :name="mode">
                <DateTimeField v-model="value[mode]" :mode="mode" locale="en-GB" class="w-64" />
            </Named>
        </div>
        <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
            <Named name="field"><DateTimeField v-model="value.date" mode="date" variant="field" locale="en-GB" class="w-52" /></Named>
            <Named name="button"><DateTimeField v-model="value.date" mode="date" variant="button" locale="en-GB" :labels="{ open: 'Change the day' }" /></Named>
            <Named name="disabled"><DateTimeField v-model="value.date" mode="date" disabled locale="en-GB" class="w-52" /></Named>
        </div>
    </div>
</template>
