<script setup>
import { Button, Card } from '@cape-ui/cape-ui/vue';
import BrandArtwork from '../brand/BrandArtwork.vue';

defineProps({
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    /** @type {{ label: string, href: string, variant: string }[]} */
    actions: { type: Array, required: true },
    /** @type {{ title: string, details: string, artwork: string }[]} */
    features: { type: Array, required: true },
});
</script>

<template>
    <div class="-mx-4 -mt-8 lg:-mx-10">
        <header class="relative overflow-hidden lg:h-[34.75rem]">
            <div class="relative z-10 mx-auto w-full max-w-6xl px-6 pt-14 pb-10 lg:pt-28">
                <h1 class="font-brand text-6xl font-bold tracking-tight text-cape-neutral-950 lg:text-[5.25rem] lg:leading-none dark:text-white">{{ name }}</h1>
                <p class="mt-4 font-brand text-2xl font-medium text-(--brand-text) sm:text-3xl lg:mt-5 lg:text-[2.125rem]">{{ tagline }}</p>
                <div class="mt-8 flex flex-wrap gap-3">
                    <Button v-for="action in actions" :key="action.href" :href="action.href" :variant="action.variant" size="lg">{{ action.label }}</Button>
                </div>
            </div>
            <BrandArtwork name="cloth" class="block h-52 w-full sm:h-72 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-auto lg:max-w-none" />
        </header>

        <section class="mx-auto grid w-full max-w-6xl gap-4 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
            <Card v-for="feature in features" :key="feature.title" :interactive="false">
                <BrandArtwork :name="feature.artwork" class="size-11" />
                <h2 class="mt-4 text-sm font-semibold text-cape-neutral-950 dark:text-white">{{ feature.title }}</h2>
                <p class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ feature.details }}</p>
            </Card>
        </section>
    </div>
</template>
