<script setup>
import { ref } from 'vue';
import { Radio, RadioGroup } from '@cape-ui/cape-ui/vue';

const size = ref('m');
const sizes = [
    { value: 's', label: 'Small' },
    { value: 'm', label: 'Medium' },
    { value: 'l', label: 'Large' },
];
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-12 gap-y-6">
        <Named v-for="orientation in ['vertical', 'horizontal']" :key="orientation" :name="orientation">
            <RadioGroup v-model="size" :orientation="orientation" :aria-label="`Size, ${orientation}`">
                <label v-for="option in sizes" :key="option.value" class="flex items-center gap-2 text-sm text-cape-neutral-800 dark:text-cape-neutral-200">
                    <Radio :value="option.value" />{{ option.label }}
                </label>
            </RadioGroup>
        </Named>
        <Named name="disabled">
            <RadioGroup v-model="size" disabled aria-label="Size, locked">
                <label v-for="option in sizes" :key="option.value" class="flex items-center gap-2 text-sm text-cape-neutral-800 dark:text-cape-neutral-200">
                    <Radio :value="option.value" />{{ option.label }}
                </label>
            </RadioGroup>
        </Named>
    </div>
</template>
