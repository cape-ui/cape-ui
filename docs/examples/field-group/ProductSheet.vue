<script setup>
import { reactive } from 'vue';
import { ChoiceSegment, EditSegment, FieldGroup, FieldSegment } from '@cape-ui/cape-ui/vue';

const shipping = [
    { value: 'parcel', label: 'Parcel', hint: 'Up to 30 kg', state: 'success' },
    { value: 'bulky', label: 'Bulky parcel', hint: 'Two working days longer', state: 'success' },
    { value: 'freight', label: 'Freight', hint: 'On a pallet, from 5 kg', state: 'warning' },
];

const product = reactive({ weight: 2400, shipping: 'parcel' });
const state = reactive({ weight: { saving: false, error: '' }, shipping: { saving: false, error: '' } });

async function update(field, value, refusal) {
    state[field].saving = true;
    state[field].error = '';
    await new Promise((resolve) => setTimeout(resolve, 900));
    state[field].error = refusal ?? '';

    if (!refusal) {
        product[field] = value;
    }

    state[field].saving = false;
}

const saveWeight = (grams) => update('weight', grams, grams === null || grams > 30000 ? 'Above 30 kg it has to go by freight.' : null);
const saveShipping = (method) => update('shipping', method, method === 'freight' && product.weight < 5000 ? 'Too light for freight' : null);
</script>

<template>
    <FieldGroup label="Cast iron pan, 28 cm">
        <FieldSegment label="Article" value="CP-2800" mono copy />
        <EditSegment label="Weight" :value="product.weight" :display="`${(product.weight / 1000).toFixed(2)} kg`" type="integer" suffix="g" :saving="state.weight.saving" :error="state.weight.error" @save="saveWeight" />
        <ChoiceSegment label="Shipping" :model-value="product.shipping" :options="shipping" :saving="state.shipping.saving" :error="state.shipping.error" @save="saveShipping" />
    </FieldGroup>
</template>
