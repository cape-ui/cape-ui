<script setup>
import { Icon, provideIcons, useIcons } from '@cape-ui/cape-ui/vue';
import { FRAMEWORKS, FRAMEWORK_ICONS } from '../frameworks.js';

provideIcons({ ...useIcons(), ...FRAMEWORK_ICONS });
</script>

<template>
    <section class="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 pb-12" aria-labelledby="doc-frameworks">
        <h2 id="doc-frameworks" class="text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">Available for</h2>
        <ul class="flex flex-wrap justify-center gap-x-10 gap-y-4">
            <li v-for="framework in FRAMEWORKS" :key="framework.value" class="flex items-center gap-2 text-cape-neutral-600 dark:text-cape-neutral-300">
                <Icon :name="`doc-framework-${framework.value}`" class="size-6" />
                <span class="text-sm font-medium">{{ framework.label }}</span>
            </li>
        </ul>
    </section>
</template>
