<script setup>
import { ref } from 'vue';
import { Combobox, FormField } from '@cape-ui/cape-ui/vue';

const centres = {
    4100: 'Marketing campaigns',
    4120: 'Trade fairs',
    4300: 'Office supplies',
    4310: 'Software licences',
    4500: 'Travel',
    4520: 'Company cars',
    4700: 'Training',
    4900: 'Legal and consulting',
};

const centre = ref(0);
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Cost centre" hint="Name or number">
            <Combobox v-model="centre" :options="centres" search-values placeholder="Choose a cost centre" search-placeholder="Try 43 or travel" all-label="No cost centre">
                <template #option="{ keyValue, label }">
                    <span class="flex min-w-0 items-baseline gap-2">
                        <span class="font-mono text-xs opacity-60">{{ keyValue }}</span>
                        <span class="truncate">{{ label }}</span>
                    </span>
                </template>
            </Combobox>
        </FormField>
    </div>
</template>
