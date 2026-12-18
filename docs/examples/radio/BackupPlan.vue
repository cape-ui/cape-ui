<script setup>
import { ref } from 'vue';
import { Button, Radio } from '@cape-ui/cape-ui/vue';

const plans = [
    { value: 'daily', title: 'Daily', detail: 'Every night at 02:00, kept for 14 days.' },
    { value: 'hourly', title: 'Hourly', detail: 'On the hour, kept for 7 days.' },
    { value: 'off', title: 'Off', detail: 'No copies. Restoring will not be possible.' },
];

const plan = ref('daily');
const saved = ref('daily');
const saving = ref(false);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    saved.value = plan.value;
    saving.value = false;
}
</script>

<template>
    <div>
        <div class="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Backup plan">
            <label
                v-for="entry in plans"
                :key="entry.value"
                class="flex cursor-pointer items-start gap-3 rounded-cape-card p-3 ring-1"
                :class="plan === entry.value ? 'bg-cape-primary-50 ring-cape-primary-500 dark:bg-cape-primary-500/10 dark:ring-cape-primary-400' : 'ring-cape-neutral-200 dark:ring-white/10'"
            >
                <Radio v-model="plan" :value="entry.value" name="backup-plan" class="mt-0.5" />
                <span class="text-sm font-medium text-cape-neutral-900 dark:text-white">
                    {{ entry.title }}
                    <span class="mt-0.5 block font-normal text-cape-neutral-500 dark:text-cape-neutral-400">{{ entry.detail }}</span>
                </span>
            </label>
        </div>
        <div class="mt-4 flex items-center gap-3">
            <Button variant="primary" :loading="saving" :disabled="plan === saved" @click="save">Save plan</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Current plan: {{ saved }}</span>
        </div>
    </div>
</template>
