<script setup>
import { reactive } from 'vue';
import { FormField, NumberField, TextArea, TextField } from '@cape-ui/cape-ui/vue';

const shop = reactive({
    name: 'Fernhill Seed Company',
    notice: 'Orders placed before 14:00 leave the same day.',
    freeShippingFrom: 45,
});
</script>

<template>
    <div class="max-w-md space-y-5">
        <FormField variant="label" label="Shop name" description="Shown in the header and on every invoice.">
            <TextField v-model="shop.name" />
        </FormField>
        <FormField variant="label" label="Checkout notice" :hint="`${shop.notice.length} / 120`" :error="shop.notice.length > 120 ? 'Keep the notice under 120 characters.' : ''">
            <TextArea v-model="shop.notice" :rows="2" />
        </FormField>
        <FormField variant="label" label="Free shipping from" hint="Optional" description="Leave empty to always charge shipping.">
            <NumberField v-model="shop.freeShippingFrom" prefix="€" min="0" class="w-32" />
        </FormField>
    </div>
</template>
