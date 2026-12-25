<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { ThemeSwitch } from '@cape-ui/cape-ui/vue';

const STORAGE_KEY = 'vitepress-theme-appearance';
const FOLLOWS_SYSTEM = 'auto';

const scheme = ref(null);

function readScheme() {
    const stored = window.localStorage.getItem(STORAGE_KEY) ?? FOLLOWS_SYSTEM;
    scheme.value = stored === FOLLOWS_SYSTEM ? 'system' : stored;
}

function pickScheme(picked) {
    const stored = picked === 'system' ? FOLLOWS_SYSTEM : picked;
    window.localStorage.setItem(STORAGE_KEY, stored);
    // VitePress only offers light or dark; it takes over the third answer from its storage, as it does from another tab.
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: stored, storageArea: window.localStorage }));
}

onMounted(() => {
    readScheme();
    window.addEventListener('storage', readScheme);
});

onUnmounted(() => window.removeEventListener('storage', readScheme));
</script>

<template>
    <ThemeSwitch :model-value="scheme" @update:model-value="pickScheme" />
</template>
