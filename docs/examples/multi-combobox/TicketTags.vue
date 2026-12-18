<script setup>
import { ref } from 'vue';
import { FormField, MultiCombobox } from '@cape-ui/cape-ui/vue';

const tags = {
    billing: 'Billing', bug: 'Bug', checkout: 'Checkout', delivery: 'Delivery', feature: 'Feature request',
    login: 'Login', mobile: 'Mobile app', newsletter: 'Newsletter', refund: 'Refund', returns: 'Returns',
    urgent: 'Urgent', warranty: 'Warranty',
};

const picked = ref(['delivery', 'refund']);
</script>

<template>
    <div class="max-w-sm">
        <p class="mb-3 text-sm text-cape-neutral-900 dark:text-cape-neutral-100">#4821 · Parcel arrived with a broken lid</p>
        <FormField label="Tags">
            <MultiCombobox v-model="picked" :options="tags" placeholder="Add tags" search-placeholder="Search tags…" all-label="Remove all tags" />
        </FormField>
        <div class="mt-3 flex flex-wrap gap-1.5">
            <span v-for="tag in picked" :key="tag" class="rounded-full bg-cape-neutral-100 px-2.5 py-0.5 text-xs text-cape-neutral-700 dark:bg-cape-neutral-800 dark:text-cape-neutral-300">{{ tags[tag] }}</span>
            <span v-if="!picked.length" class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No tags yet</span>
        </div>
    </div>
</template>
