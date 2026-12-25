<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { OptionStrip } from '@cape-ui/cape-ui/vue';
import IconDesktop from './IconDesktop.vue';

const STORAGE_KEY = 'vitepress-theme-appearance';

const SCHEMES = [
    { value: 'auto', label: 'System', icon: IconDesktop, hideLabel: true },
    { value: 'light', label: 'Light', icon: 'cape:outline:sun', hideLabel: true },
    { value: 'dark', label: 'Dark', icon: 'cape:outline:moon', hideLabel: true },
];

const scheme = ref(null);

function readScheme() {
    scheme.value = window.localStorage.getItem(STORAGE_KEY) ?? 'auto';
}

function pickScheme(value) {
    window.localStorage.setItem(STORAGE_KEY, value);
    // VitePress only offers light or dark; it takes over the third answer from its storage, as it does from another tab.
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: value, storageArea: window.localStorage }));
}

onMounted(() => {
    readScheme();
    window.addEventListener('storage', readScheme);
});

onUnmounted(() => window.removeEventListener('storage', readScheme));
</script>

<template>
    <OptionStrip :model-value="scheme" :options="SCHEMES" variant="segmented" :marker="false" aria-label="Colour scheme" @update:model-value="pickScheme" />
</template>
