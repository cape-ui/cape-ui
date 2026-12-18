<script setup>
import { computed, onMounted, ref } from 'vue';
import { Button, ThemeToggle } from '@cape-ui/cape-ui/vue';

const system = ref(false);
const choice = ref(null);
const dark = computed({
    get: () => choice.value ?? system.value,
    set: (value) => { choice.value = value; },
});

onMounted(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    system.value = query.matches;
    query.addEventListener('change', (event) => { system.value = event.matches; });
});
</script>

<template>
    <div class="flex max-w-md flex-col gap-3">
        <div class="flex items-center justify-between gap-4 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">
            {{ choice === null ? `Following your system, which asks for ${system ? 'dark' : 'light'}` : `You chose ${choice ? 'dark' : 'light'}` }}
            <ThemeToggle v-model="dark" />
        </div>
        <div class="preview rounded-cape-card p-5" :class="{ dark }">
            <p class="text-sm font-semibold">Appearance</p>
            <p class="mt-2 text-sm opacity-70">{{ choice === null ? 'This box changes when the system does.' : 'The system is no longer followed.' }}</p>
        </div>
        <Button class="self-start" variant="secondary" size="sm" :disabled="choice === null" @click="choice = null">Follow the system again</Button>
    </div>
</template>

<style scoped>
.preview {
    background: white;
    color: var(--color-cape-neutral-900);
    box-shadow: 0 0 0 1px var(--color-cape-neutral-200);
}

.preview.dark {
    background: var(--color-cape-neutral-900);
    color: white;
    box-shadow: 0 0 0 1px rgb(255 255 255 / 0.15);
}
</style>
