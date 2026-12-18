<script setup>
import { ref } from 'vue';
import { PageLinks } from '@cape-ui/cape-ui/vue';

const opened = ref(false);
const next = { label: 'Setting up payroll for a team that is paid weekly and monthly', href: '#/handbook/payroll' };

function open(link, event) {
    event.preventDefault();
    opened.value = true;
}
</script>

<template>
    <div class="max-w-xl">
        <p class="text-sm text-cape-neutral-600 dark:text-cape-neutral-400">{{ opened ? 'The payroll chapter would open now.' : 'Welcome to the Tallis & Byrne staff handbook. Start with the chapter below.' }}</p>
        <PageLinks :next="next" class="mt-6" @navigate="open" />
    </div>
</template>
