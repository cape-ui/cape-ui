<script setup>
import { Avatar, HoverCard } from '@cape-ui/cape-ui/vue';

const person = { name: 'Dara Lindqvist', role: 'Head of Operations', team: 'Fulfilment, Gothenburg', since: 'With Calder Supply since 2021', open: 7 };
</script>

<template>
    <p class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
        Stock count for aisle 12 was approved by
        <HoverCard side="bottom" align="start" class="align-baseline">
            <a href="#api" class="font-medium text-cape-primary-600 underline decoration-dotted underline-offset-2 dark:text-cape-primary-400">{{ person.name }}</a>
            <template #content>
                <div class="flex gap-3 p-4">
                    <Avatar :name="person.name" size="lg" />
                    <div class="min-w-0 text-sm">
                        <p class="font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ person.name }}</p>
                        <p class="text-cape-neutral-600 dark:text-cape-neutral-300">{{ person.role }}</p>
                        <p class="mt-2 text-cape-neutral-500 dark:text-cape-neutral-400">{{ person.team }}</p>
                        <p class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ person.since }}</p>
                    </div>
                </div>
            </template>
        </HoverCard>
        yesterday at 17:42.
    </p>
</template>
