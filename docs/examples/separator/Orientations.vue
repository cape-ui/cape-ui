<script setup>
import { Separator } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-12 gap-y-6">
        <Named name="horizontal" class="w-64">
            <div class="w-full space-y-3 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
                <div>Delivery address</div>
                <Separator />
                <div>Billing address</div>
            </div>
        </Named>
        <Named name="vertical">
            <div class="flex h-9 items-center gap-3 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
                <span>Bold</span>
                <Separator orientation="vertical" />
                <span>Align left</span>
            </div>
        </Named>
    </div>
</template>
