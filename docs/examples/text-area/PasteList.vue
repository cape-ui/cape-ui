<script setup>
import { computed, ref } from 'vue';
import { Button, FormField, TextArea } from '@cape-ui/cape-ui/vue';

const pasted = ref('wren.halloway@mossgate.example\nidris.fenn@mossgate.example\nnot-an-address\ncoralie.vance@mossgate.example');
const sent = ref('');

const lines = computed(() => pasted.value.split('\n').map((line) => line.trim()).filter(Boolean));
const invalid = computed(() => lines.value.filter((line) => !/^\S+@\S+\.\S+$/.test(line)));
const error = computed(() => (invalid.value.length ? `Not an email address: ${invalid.value.join(', ')}` : ''));
</script>

<template>
    <div class="max-w-md">
        <FormField label="Invite colleagues" description="One email address per line." :error="error">
            <TextArea v-model="pasted" mono :rows="5" spellcheck="false" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :disabled="!lines.length || Boolean(error)" @click="sent = `${lines.length} invitations sent`">
                Send {{ lines.length }} {{ lines.length === 1 ? 'invitation' : 'invitations' }}
            </Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ sent }}</span>
        </div>
    </div>
</template>
