<script setup>
import { computed, ref } from 'vue';
import { Alert, Button, TextField } from '@cape-ui/cape-ui/vue';

const iban = ref('');
const saved = ref(false);
const missing = computed(() => iban.value.trim().length < 15);

function save() {
    saved.value = true;
}
</script>

<template>
    <div class="max-w-md space-y-4">
        <Alert v-if="missing" variant="warning" title="No bank account on file" description="Payouts for Lindqvist Ceramics are on hold until an IBAN is entered." />
        <Alert v-else-if="saved" variant="success" title="Bank account saved" description="The next payout runs on Friday." />
        <label class="block space-y-1 text-sm font-medium text-cape-neutral-700 dark:text-cape-neutral-300">
            <span>IBAN</span>
            <TextField v-model="iban" mono placeholder="NO93 8601 1117 947" @update:model-value="saved = false" />
        </label>
        <Button variant="cta" :disabled="missing" @click="save">Save bank account</Button>
    </div>
</template>
