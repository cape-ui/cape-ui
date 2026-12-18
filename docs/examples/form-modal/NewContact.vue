<script setup>
import { computed, ref } from 'vue';
import { Button, FormField, FormModal, TextField } from '@cape-ui/cape-ui/vue';

const contacts = ref([{ name: 'Mira Okafor', email: 'mira@fernhill-studio.example' }]);
const open = ref(false);
const busy = ref(false);
const tried = ref(false);
const form = ref({ name: '', email: '' });

const errors = computed(() => ({
    name: form.value.name.trim() ? '' : 'Enter a name.',
    email: /^\S+@\S+\.\S+$/.test(form.value.email) ? '' : 'Enter a valid email address.',
}));

function start() {
    form.value = { name: '', email: '' };
    tried.value = false;
    open.value = true;
}

async function submit() {
    tried.value = true;

    if (errors.value.name || errors.value.email) {
        return;
    }

    busy.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    contacts.value.push({ ...form.value });
    busy.value = false;
    open.value = false;
}
</script>

<template>
    <div class="flex w-full max-w-sm flex-col items-start gap-3">
        <div class="w-full divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="contact in contacts" :key="contact.email" class="flex justify-between gap-3 py-2">
                <span class="text-cape-neutral-900 dark:text-cape-neutral-100">{{ contact.name }}</span>
                <span class="truncate text-cape-neutral-500 dark:text-cape-neutral-400">{{ contact.email }}</span>
            </div>
        </div>
        <Button variant="primary" @click="start">Add contact</Button>
    </div>

    <FormModal :open="open" title="New contact" size="sm" submit-label="Add contact" :busy="busy" @cancel="open = false" @submit="submit">
        <FormField label="Name" required :error="tried && errors.name">
            <TextField v-model="form.name" :invalid="tried && !!errors.name" placeholder="Jonte Albrecht" />
        </FormField>
        <FormField label="Email" required :error="tried && errors.email">
            <TextField v-model="form.email" type="email" :invalid="tried && !!errors.email" placeholder="jonte@example.com" />
        </FormField>
    </FormModal>
</template>
