<script setup>
import { computed, ref } from 'vue';
import { Button, FileField, FormField } from '@cape-ui/cape-ui/vue';

const LIMIT = 2 * 1048576;

const file = ref(null);
const saved = ref('');

const error = computed(() => {
    if (!file.value) return '';
    if (!file.value.type.startsWith('image/')) return `${file.value.name} is not an image.`;

    return file.value.size > LIMIT ? `${file.value.name} is larger than 2 MB. Pick a smaller picture.` : '';
});
</script>

<template>
    <div class="max-w-md">
        <FormField label="Portrait for the team page" :error="error">
            <FileField v-model="file" accept="image/png,image/jpeg" label="Click to choose a portrait or drop it here" hint="JPG or PNG, up to 2 MB" @change="saved = ''" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :disabled="!file || Boolean(error)" @click="saved = 'Portrait saved'">Save portrait</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ saved }}</span>
        </div>
    </div>
</template>
