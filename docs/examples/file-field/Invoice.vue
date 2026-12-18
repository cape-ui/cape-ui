<script setup>
import { ref } from 'vue';
import { Button, FileField } from '@cape-ui/cape-ui/vue';

const file = ref(null);
const sending = ref(false);
const result = ref('');

async function submit() {
    sending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    sending.value = false;
    result.value = `${file.value.name} is with accounting`;
}
</script>

<template>
    <div class="max-w-md">
        <FileField v-model="file" accept="application/pdf" label="Click to add the supplier invoice or drop it here" hint="PDF, one file, up to 10 MB" @change="result = ''" />
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :disabled="!file" :loading="sending" @click="submit">Send to accounting</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ result || (file ? '' : 'No invoice chosen yet') }}</span>
        </div>
    </div>
</template>
