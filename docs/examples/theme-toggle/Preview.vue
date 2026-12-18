<script setup>
import { ref } from 'vue';
import { ThemeToggle } from '@cape-ui/cape-ui/vue';

const dark = ref(false);
</script>

<template>
    <div class="flex max-w-md flex-col gap-3">
        <div class="flex items-center justify-between gap-4 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">
            Scheme of the preview: {{ dark ? 'dark' : 'light' }}
            <ThemeToggle v-model="dark" />
        </div>
        <div class="preview rounded-cape-card p-5" :class="{ dark }">
            <p class="text-sm font-semibold">Delivery note 7731</p>
            <p class="mt-2 text-sm opacity-70">Twelve crates of glassware for Okonjo &amp; Reyes, leaving the Ashby depot on Thursday.</p>
            <p class="mt-4 text-xs opacity-60">The box carries the class <code>{{ dark ? 'preview dark' : 'preview' }}</code>.</p>
        </div>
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
