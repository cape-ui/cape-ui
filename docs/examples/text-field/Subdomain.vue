<script setup>
import { ref, watch } from 'vue';
import { FormField, TextField } from '@cape-ui/cape-ui/vue';

const taken = ['harbour', 'atelier', 'demo'];

const name = ref('');
const checking = ref(false);
const error = ref('');
const free = ref('');
let timer;

watch(name, (value) => {
    clearTimeout(timer);
    error.value = '';
    free.value = '';
    checking.value = false;

    if (!value) return;
    if (!/^[a-z0-9-]+$/.test(value)) {
        error.value = 'Lowercase letters, digits and hyphens only.';
        return;
    }

    checking.value = true;
    timer = setTimeout(() => {
        checking.value = false;
        if (taken.includes(value)) error.value = `${value}.quillboard.example is already taken.`;
        else free.value = `${value}.quillboard.example is free.`;
    }, 800);
});
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Workspace address" description="Try “harbour” or “atelier”, both are taken." :error="error">
            <TextField v-model="name" mono placeholder="your-team" :loading="checking" autocomplete="off" spellcheck="false" />
        </FormField>
        <div class="mt-1.5 h-4 text-xs text-cape-success-700 dark:text-cape-success-400">{{ free }}</div>
    </div>
</template>
