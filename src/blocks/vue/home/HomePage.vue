<script setup>
import { Button, Card } from '@cape-ui/cape-ui/vue';

/**
 * The opening page of a product or a documentation site: what it is in one line, where to go next, and what it is
 * good at. Copy the folder, rename it, and replace the wording; the page only shows what it is given.
 */
defineProps({
    name: { type: String, required: true },
    /** The one line under the name. */
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    /**
     * The first action is the one to take; give it the `cta` variant and the rest a quiet one.
     *
     * @type {{ label: string, href: string, variant?: string }[]}
     */
    actions: { type: Array, default: () => [] },
    /** @type {{ title: string, details: string }[]} */
    features: { type: Array, default: () => [] },
});
</script>

<template>
    <div class="cape-home-page mx-auto flex w-full max-w-6xl flex-col gap-12 py-8 lg:py-16">
        <header class="flex flex-col items-center gap-10 text-center lg:flex-row lg:text-left">
            <div class="flex min-w-0 flex-1 flex-col items-center gap-4 lg:items-start">
                <h1 class="text-4xl font-bold tracking-tight text-cape-primary-600 sm:text-5xl dark:text-cape-primary-400">{{ name }}</h1>
                <p v-if="tagline" class="text-2xl font-semibold tracking-tight text-cape-neutral-950 sm:text-3xl dark:text-white">{{ tagline }}</p>
                <p v-if="description" class="max-w-prose text-base text-cape-neutral-500 dark:text-cape-neutral-400">{{ description }}</p>

                <div v-if="actions.length" class="mt-2 flex flex-wrap justify-center gap-3 lg:justify-start">
                    <Button v-for="action in actions" :key="action.href" :href="action.href" :variant="action.variant ?? 'secondary'" size="lg">{{ action.label }}</Button>
                </div>
            </div>

            <div v-if="$slots.image" class="cape-home-page__image flex w-full max-w-sm shrink-0 items-center justify-center">
                <slot name="image" />
            </div>
        </header>

        <section v-if="features.length" class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr))">
            <Card v-for="feature in features" :key="feature.title" :interactive="false">
                <h2 class="text-sm font-semibold text-cape-neutral-950 dark:text-white">{{ feature.title }}</h2>
                <p class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ feature.details }}</p>
            </Card>
        </section>
    </div>
</template>
