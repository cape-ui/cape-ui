<script setup>
import { BUILTIN_ICONS, Icon } from '@cape-ui/cape-ui/vue';

const names = Object.keys(BUILTIN_ICONS).sort().map((name) => `cape:${name}`);
</script>

<template>
    <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-2">
        <div
            v-for="name in names"
            :key="name"
            class="flex items-center gap-3 rounded-cape-control px-3 py-2 ring-1 ring-cape-neutral-200 dark:ring-white/10"
        >
            <Icon :name="name" class="h-5 w-5 shrink-0 text-cape-neutral-700 dark:text-cape-neutral-200" />
            <code class="text-xs text-cape-neutral-600 dark:text-cape-neutral-400">{{ name }}</code>
        </div>
    </div>
</template>
