<script setup>
import { computed, ref } from 'vue';
import { DateTimeField, FormField } from '@cape-ui/cape-ui/vue';

const opens = ref('09:00');
const closes = ref('18:30');

function minutes(time) {
    const [hours, rest] = time.split(':').map(Number);

    return hours * 60 + rest;
}

const summary = computed(() => {
    if (!opens.value || !closes.value) {
        return 'Closed on Saturdays';
    }

    const span = minutes(closes.value) - minutes(opens.value);

    return span > 0 ? `Open for ${Math.floor(span / 60)} h ${span % 60} min on Saturdays` : 'The shop has to close after it opens';
});
</script>

<template>
    <div>
        <div class="flex items-end gap-3">
            <FormField label="Opens">
                <DateTimeField v-model="opens" mode="time" :minute-step="15" class="w-28" />
            </FormField>
            <FormField label="Closes">
                <DateTimeField v-model="closes" mode="time" :minute-step="15" class="w-28" />
            </FormField>
        </div>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ summary }}</p>
    </div>
</template>
