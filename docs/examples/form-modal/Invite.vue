<script setup>
import { computed, ref } from 'vue';
import { Button, FormField, FormModal, OptionStrip, TextField } from '@cape-ui/cape-ui/vue';

const open = ref(false);
const busy = ref(false);
const email = ref('');
const role = ref('editor');
const sent = ref('');

const roles = [
    { value: 'viewer', label: 'Viewer' },
    { value: 'editor', label: 'Editor' },
    { value: 'admin', label: 'Admin' },
];

const valid = computed(() => /^\S+@\S+\.\S+$/.test(email.value));

async function invite() {
    busy.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1100));
    sent.value = `Invitation sent to ${email.value} as ${role.value}`;
    busy.value = false;
    open.value = false;
    email.value = '';
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="primary" @click="open = true">Invite teammate</Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ sent || 'Nobody invited yet' }}</span>
    </div>

    <FormModal
        :open="open"
        title="Invite to Harbour Coffee Roasters"
        size="sm"
        submit-label="Send invitation"
        :submit-disabled="!valid"
        :busy="busy"
        @cancel="open = false"
        @submit="invite"
    >
        <FormField label="Email" description="They get a link that is valid for seven days.">
            <TextField v-model="email" type="email" placeholder="name@company.com" />
        </FormField>
        <FormField label="Role">
            <OptionStrip v-model="role" :options="roles" variant="segmented" aria-label="Role" />
        </FormField>
    </FormModal>
</template>
