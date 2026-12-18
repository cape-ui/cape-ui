<script setup>
import { HoverCard } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="space-y-6 py-6">
        <div class="flex flex-wrap items-start justify-center gap-x-8 gap-y-4">
            <Named v-for="side in ['top', 'bottom', 'left', 'right']" :key="side" :name="side">
                <HoverCard :side="side">
                    <span class="text-sm font-medium text-cape-primary-600 underline decoration-dotted underline-offset-2 dark:text-cape-primary-400">Hover me</span>
                    <template #content><p class="p-3 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">Opens on the {{ side }}</p></template>
                </HoverCard>
            </Named>
        </div>
        <div class="flex flex-wrap items-start justify-center gap-x-8 gap-y-4">
            <Named v-for="align in ['start', 'center', 'end']" :key="align" :name="align">
                <HoverCard side="bottom" :align="align">
                    <span class="text-sm font-medium text-cape-primary-600 underline decoration-dotted underline-offset-2 dark:text-cape-primary-400">Hover me, a longer anchor</span>
                    <template #content><p class="p-3 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">Aligned {{ align }}</p></template>
                </HoverCard>
            </Named>
        </div>
    </div>
</template>
