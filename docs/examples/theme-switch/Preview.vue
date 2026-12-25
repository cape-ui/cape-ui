<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ThemeSwitch } from '@cape-ui/cape-ui/vue';

const scheme = ref('system');
const systemDark = ref(false);
const dark = computed(() => (scheme.value === 'system' ? systemDark.value : scheme.value === 'dark'));

let query;

function readSystem() {
    systemDark.value = query.matches;
}

onMounted(() => {
    query = window.matchMedia('(prefers-color-scheme: dark)');
    readSystem();
    query.addEventListener('change', readSystem);
});

onUnmounted(() => query.removeEventListener('change', readSystem));
</script>

<template>
    <div class="flex max-w-md flex-col gap-3">
        <ThemeSwitch v-model="scheme" class="self-start" />
        <div class="preview rounded-cape-card p-5" :class="{ dark }">
            <p class="text-sm font-semibold">Night ferry to Lindholm</p>
            <p class="mt-2 text-sm opacity-70">Boarding closes at 21:40, cabins open from 21:00.</p>
            <p class="mt-4 text-xs opacity-60">{{ scheme === 'system' ? `Your system asks for ${dark ? 'dark' : 'light'}.` : `You picked ${scheme}.` }}</p>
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
