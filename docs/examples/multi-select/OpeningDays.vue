<script setup>
import { ref } from 'vue';
import { FormField, MultiSelect } from '@cape-ui/cape-ui/vue';

const days = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const hours = { mon: '9 – 18', tue: '9 – 18', wed: '9 – 13', thu: '9 – 20', fri: '9 – 18', sat: '10 – 14' };

const open = ref(['mon', 'tue', 'thu', 'fri']);
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Pick-up counter open on" :description="`${open.length} days a week`">
            <MultiSelect v-model="open" :options="days" variant="field" placeholder="Closed all week" all-label="Close all week" :preview-limit="2">
                <template #option="{ option, label }">
                    <span class="min-w-0 flex-1 truncate">{{ label }}</span>
                    <span class="text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ hours[option.value] }}</span>
                </template>
            </MultiSelect>
        </FormField>
    </div>
</template>
