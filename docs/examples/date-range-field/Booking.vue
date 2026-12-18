<script setup>
import { computed, ref } from 'vue';
import { DateRangeField, FormField } from '@cape-ui/cape-ui/vue';

const stay = ref({ from: '2027-07-10', to: '2027-07-17' });
const rate = 124;

function day(value) {
    const [year, month, date] = value.split('-').map(Number);

    return Date.UTC(year, month - 1, date);
}

const nights = computed(() => (stay.value.from && stay.value.to ? Math.round((day(stay.value.to) - day(stay.value.from)) / 86400000) : 0));
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Your stay" description="Dune cottage, sleeps four. Open from 1 May.">
            <DateRangeField v-model="stay" min="2027-05-01" locale="en-GB" placeholder="Arrival – departure" class="w-full" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            <template v-if="nights > 0">{{ nights }} nights × € {{ rate }}.00 = <span class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">€ {{ (nights * rate).toLocaleString('en-GB') }}.00</span></template>
            <template v-else>Choose arrival and departure to see the price.</template>
        </p>
    </div>
</template>
