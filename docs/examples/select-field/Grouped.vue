<script setup>
import { ref } from 'vue';
import { FormField, SelectField } from '@cape-ui/cape-ui/vue';

const slot = ref('thu-am');

const labels = {
    'thu-am': 'Thursday between 8:00 and 12:00',
    'thu-pm': 'Thursday between 13:00 and 18:00',
    'fri-am': 'Friday between 8:00 and 12:00',
    'fri-pm': 'Friday between 13:00 and 18:00',
    'sat-am': 'Saturday between 9:00 and 13:00',
};
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Delivery window">
            <SelectField v-model="slot" class="w-full">
                <optgroup label="Thursday, 14 October">
                    <option value="thu-am">Morning, 8:00 – 12:00</option>
                    <option value="thu-pm">Afternoon, 13:00 – 18:00</option>
                </optgroup>
                <optgroup label="Friday, 15 October">
                    <option value="fri-am">Morning, 8:00 – 12:00</option>
                    <option value="fri-pm" disabled>Afternoon, fully booked</option>
                </optgroup>
                <optgroup label="Saturday, 16 October">
                    <option value="sat-am">Morning, 9:00 – 13:00</option>
                </optgroup>
            </SelectField>
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">The courier arrives {{ labels[slot] }}.</p>
    </div>
</template>
