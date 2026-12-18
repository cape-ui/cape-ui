<script setup>
import { ref } from 'vue';
import { FormField, TextField } from '@cape-ui/cape-ui/vue';

const name = ref('Juniper Street Barbers');
</script>

<template>
    <div class="grid max-w-3xl gap-x-10 gap-y-6 sm:grid-cols-2">
        <Named v-for="variant in ['caption', 'label']" :key="variant" :name="variant" wide>
            <FormField :variant="variant" label="Shop name" hint="Shown on invoices" description="As registered with the chamber of trade." required error="This name is already taken.">
                <TextField v-model="name" />
            </FormField>
        </Named>
    </div>
</template>
