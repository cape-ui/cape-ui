<script setup>
import { ref } from 'vue';
import { Button, FormField, FormModal, TextField } from '@cape-ui/cape-ui/vue';

const size = ref(null);
const variant = ref('cta');
const name = ref('');

function show(nextSize, nextVariant) {
    size.value = nextSize;
    variant.value = nextVariant;
}
</script>

<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
            <Named v-for="option in ['sm', 'md', 'lg', 'xl', 'full']" :key="option" :name="option">
                <Button variant="outlined" @click="show(option, 'cta')">Open</Button>
            </Named>
        </div>
        <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
            <Named v-for="option in ['cta', 'primary', 'danger']" :key="option" :name="option">
                <Button variant="outlined" @click="show('sm', option)">Open</Button>
            </Named>
        </div>
    </div>

    <FormModal :open="size !== null" :size="size" :submit-variant="variant" title="New folder" submit-label="Create" cancel-label="Cancel" @cancel="size = null" @submit="size = null">
        <FormField label="Name">
            <TextField v-model="name" placeholder="Contracts 2027" />
        </FormField>
    </FormModal>
</template>
