<script setup>
import { reactive, ref } from 'vue';
import { Button, FormField, TextField } from '@cape-ui/cape-ui/vue';

const form = reactive({ name: '', email: '', password: '' });
const errors = reactive({ name: '', email: '', password: '' });
const sending = ref(false);
const welcome = ref('');

function validate() {
    errors.name = form.name.trim() ? '' : 'Tell us what to call you.';
    errors.email = /^\S+@\S+\.\S+$/.test(form.email) ? '' : 'This does not look like an email address.';
    errors.password = form.password.length >= 10 ? '' : `Use at least 10 characters, ${10 - form.password.length} to go.`;

    return !errors.name && !errors.email && !errors.password;
}

async function submit() {
    welcome.value = '';
    if (!validate()) return;

    sending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    sending.value = false;

    if (form.email.toLowerCase() === 'taken@tidewell.example') {
        errors.email = 'An account with this address already exists.';
        return;
    }
    welcome.value = `Welcome aboard, ${form.name.trim()}.`;
}
</script>

<template>
    <form class="max-w-sm space-y-4" novalidate @submit.prevent="submit">
        <FormField label="Name" required :error="errors.name">
            <TextField v-model="form.name" placeholder="Maren Oswald" />
        </FormField>
        <FormField label="Work email" required description="Try taken@tidewell.example to see an error from the server." :error="errors.email">
            <TextField v-model="form.email" type="email" placeholder="maren@tidewell.example" />
        </FormField>
        <FormField label="Password" hint="10 characters or more" required :error="errors.password">
            <TextField v-model="form.password" type="password" />
        </FormField>
        <div class="flex items-center gap-3">
            <Button type="submit" variant="cta" :loading="sending">Create account</Button>
            <span class="text-sm text-cape-success-700 dark:text-cape-success-400">{{ welcome }}</span>
        </div>
    </form>
</template>
