<script setup>
import { ref } from 'vue';
import { ThemeToggle } from '@cape-ui/cape-ui/vue';

const light = ref(false);
const dark = ref(true);
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="model-value" off><ThemeToggle v-model="light" /></Named>
        <Named name="model-value"><ThemeToggle v-model="dark" /></Named>
    </div>
</template>
