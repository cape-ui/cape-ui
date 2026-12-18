<script setup>
import { computed, ref } from 'vue';
import { Button, FileField } from '@cape-ui/cape-ui/vue';

const files = ref(null);
const uploading = ref(false);
const uploaded = ref('');

const list = computed(() => (files.value ? Array.from(files.value) : []));
const megabytes = computed(() => (list.value.reduce((sum, file) => sum + file.size, 0) / 1048576).toFixed(1));

async function upload() {
    uploading.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1400));
    uploading.value = false;
    uploaded.value = `${list.value.length} ${list.value.length === 1 ? 'file' : 'files'} attached to claim CL-3077`;
}
</script>

<template>
    <div class="max-w-md">
        <FileField v-model="files" multiple accept="image/*,.pdf" label="Add photos of the damage and the receipt" hint="Images or PDF, as many as you need" @change="uploaded = ''" />
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :disabled="!list.length" :loading="uploading" @click="upload">Attach to claim</Button>
            <span class="text-sm tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">
                {{ uploaded || (list.length ? `${list.length} chosen, ${megabytes} MB in total` : 'Nothing chosen yet') }}
            </span>
        </div>
    </div>
</template>
