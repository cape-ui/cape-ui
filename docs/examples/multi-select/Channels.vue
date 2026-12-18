<script setup>
import { computed, ref } from 'vue';
import { FormField, MultiSelect } from '@cape-ui/cape-ui/vue';

const channels = { email: 'Email', sms: 'Text message', push: 'Push notification', post: 'Letter' };

const picked = ref(['email', 'push']);
const summary = computed(() => (picked.value.length
    ? `We tell you about a delayed delivery by ${picked.value.map((key) => channels[key].toLowerCase()).join(', ')}.`
    : 'You will not hear from us about delayed deliveries.'));
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Notify me by">
            <MultiSelect v-model="picked" :options="channels" variant="field" placeholder="No notifications" all-label="Turn all off" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ summary }}</p>
    </div>
</template>
