<script setup>
import { ref } from 'vue';
import { FormField, SelectMenu } from '@cape-ui/cape-ui/vue';

const statuses = [
    { value: 'draft', label: 'Draft', dot: 'bg-cape-neutral-400' },
    { value: 'review', label: 'In review', dot: 'bg-cape-warning-500' },
    { value: 'published', label: 'Published', dot: 'bg-cape-success-500' },
    { value: 'archived', label: 'Archived', dot: 'bg-cape-danger-500' },
];

const status = ref('review');
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Article status">
            <SelectMenu v-model="status" :options="statuses" empty-value="" placeholder="No status" all-label="No status">
                <template #option="{ option, label }">
                    <span class="flex min-w-0 items-center gap-2">
                        <span class="h-2 w-2 shrink-0 rounded-full" :class="option.dot"></span>
                        <span class="truncate">{{ label }}</span>
                    </span>
                </template>
            </SelectMenu>
        </FormField>
    </div>
</template>
