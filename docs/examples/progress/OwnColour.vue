<script setup>
import { Progress } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="max-w-md space-y-4">
        <div class="space-y-1.5">
            <p class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">Regatta season</p>
            <Progress :value="64" color="linear-gradient(90deg, #0ea5e9, #6366f1, #db2777)" aria-label="Regatta season" />
        </div>
        <div class="space-y-1.5">
            <p class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">Hull painting</p>
            <Progress :value="40" color="#ca8a04" aria-label="Hull painting" />
        </div>
    </div>
</template>
