<script setup>
import { ref } from 'vue';
import { ThemeSwitch } from '@cape-ui/cape-ui/vue';

const scheme = ref('system');
</script>

<template>
    <div class="flex flex-wrap items-center gap-4 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">
        <ThemeSwitch v-model="scheme" />
        Picked: {{ scheme }}
    </div>
</template>
