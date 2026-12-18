<script setup>
import { ref } from 'vue';
import { Button, OptionStrip } from '@cape-ui/cape-ui/vue';

const sizes = [
    { value: 39, label: '39' },
    { value: 40, label: '40' },
    { value: 41, label: '41', disabled: true },
    { value: 42, label: '42' },
    { value: 43, label: '43' },
];

const size = ref(null);
const basket = ref('Size 41 is sold out.');

function add() {
    basket.value = `Trail runner in size ${size.value} added to the basket.`;
}
</script>

<template>
    <div class="flex flex-col items-start gap-3">
        <OptionStrip v-model="size" :options="sizes" variant="pills" clearable :marker="false" aria-label="Shoe size" />
        <Button variant="cta" :disabled="size === null" @click="add">{{ size === null ? 'Choose a size' : 'Add to basket' }}</Button>
        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ basket }}</p>
    </div>
</template>
