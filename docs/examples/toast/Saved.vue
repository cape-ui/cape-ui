<script setup>
import { ref } from 'vue';
import { Button, TextField, ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';

provideToasts();

const toast = useToast();

const name = ref('Juniper Street Clinic');
const saving = ref(false);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    saving.value = false;
    toast.success(`"${name.value}" is now the name on all invoices.`, 'Practice name saved');
}
</script>

<template>
    <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="save">
        <TextField v-model="name" class="flex-1" />
        <Button variant="cta" type="submit" :loading="saving" :disabled="!name.trim()">Save</Button>
    </form>

    <ToastHost />
</template>
