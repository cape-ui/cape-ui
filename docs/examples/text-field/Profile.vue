<script setup>
import { reactive, ref } from 'vue';
import { Button, FormField, TextField } from '@cape-ui/cape-ui/vue';

const profile = reactive({ name: 'Anselm Corrigan', email: 'anselm@larkspur-studio.example', phone: '', website: 'https://larkspur-studio.example' });
const saving = ref(false);
const status = ref('');

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    saving.value = false;
    status.value = `Saved for ${profile.name}`;
}
</script>

<template>
    <form class="max-w-xl" @submit.prevent="save">
        <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name"><TextField v-model="profile.name" autocomplete="name" /></FormField>
            <FormField label="Email"><TextField v-model="profile.email" type="email" autocomplete="email" /></FormField>
            <FormField label="Phone" hint="Optional"><TextField v-model="profile.phone" type="tel" placeholder="+44 20 5550 0188" /></FormField>
            <FormField label="Website"><TextField v-model="profile.website" type="url" /></FormField>
        </div>
        <div class="mt-4 flex items-center gap-3">
            <Button type="submit" variant="primary" :loading="saving">Save profile</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ status }}</span>
        </div>
    </form>
</template>
