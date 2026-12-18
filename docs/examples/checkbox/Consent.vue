<script setup>
import { ref } from 'vue';
import { Button, Checkbox } from '@cape-ui/cape-ui/vue';

const terms = ref(false);
const newsletter = ref(true);
const result = ref('');

function order() {
    result.value = newsletter.value ? 'Order placed. The seed calendar arrives monthly.' : 'Order placed.';
}
</script>

<template>
    <div class="space-y-3">
        <label class="flex cursor-pointer items-start gap-3">
            <Checkbox v-model="terms" class="mt-0.5" />
            <span class="text-sm text-cape-neutral-900 dark:text-white">I accept the terms of sale of Fernhill Seed Company</span>
        </label>
        <label class="flex cursor-pointer items-start gap-3">
            <Checkbox v-model="newsletter" class="mt-0.5" />
            <span class="text-sm text-cape-neutral-900 dark:text-white">
                Send me the monthly seed calendar
                <span class="block text-cape-neutral-500 dark:text-cape-neutral-400">One email a month, no offers.</span>
            </span>
        </label>
        <label class="flex items-start gap-3">
            <Checkbox :model-value="true" disabled class="mt-0.5" />
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Send the order confirmation by email (always on)</span>
        </label>
        <div class="flex items-center gap-3 pt-1">
            <Button variant="cta" :disabled="!terms" @click="order">Place order</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ terms ? result : 'Accept the terms to go on' }}</span>
        </div>
    </div>
</template>
