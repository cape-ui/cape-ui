<script setup>
import { ref } from 'vue';
import { ThemeSwitch } from '@cape-ui/cape-ui/vue';

const scheme = ref('light');
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="size" value="md"><ThemeSwitch v-model="scheme" size="md" /></Named>
        <Named name="size" value="sm"><ThemeSwitch v-model="scheme" size="sm" /></Named>
    </div>
</template>
