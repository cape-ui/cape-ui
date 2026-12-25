<script setup>
import { withBase } from 'vitepress';
import { Button } from '@cape-ui/cape-ui/vue';
import BrandArtwork from '../brand/BrandArtwork.vue';
</script>

<template>
    <div class="flex flex-col items-center px-6 py-8 text-center lg:py-16">
        <BrandArtwork name="cape" class="size-52 lg:size-64" />
        <h1 class="mt-6 font-brand text-4xl font-bold tracking-tight text-cape-neutral-950 dark:text-white">Page not found</h1>
        <p class="mt-3 text-base text-cape-neutral-500 dark:text-cape-neutral-400">The page may have moved or no longer exists.</p>
        <Button :href="withBase('/')" variant="cta" size="lg" class="mt-6">Go to home page</Button>
    </div>
</template>
