<script setup>
import { Card } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="grid max-w-3xl gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Named name="interactive">
            <Card class="w-full">
                <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Harbour tour</h4>
                <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">The frame answers the pointer</div>
            </Card>
        </Named>
        <Named name="interactive" off>
            <Card :interactive="false" class="w-full">
                <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Lighthouse walk</h4>
                <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Stays still under the pointer</div>
            </Card>
        </Named>
        <Named name="active">
            <Card active class="w-full">
                <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Seal safari</h4>
                <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Ringed as the chosen one</div>
            </Card>
        </Named>
        <Named name="href">
            <Card href="#api" class="w-full">
                <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Island ferry</h4>
                <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">The whole card is a link</div>
            </Card>
        </Named>
    </div>
</template>
