<script setup>
import { ref } from 'vue';
import { Button } from '@cape-ui/cape-ui/vue';

const saving = ref(false);
const savedAt = ref(null);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    saving.value = false;
    savedAt.value = new Date().toLocaleTimeString();
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="cta" :loading="saving" @click="save">Save changes</Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ savedAt ? `Saved at ${savedAt}` : 'Not saved yet' }}</span>
    </div>
</template>
