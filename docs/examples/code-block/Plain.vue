<script setup>
import { CodeBlock } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex max-w-xl flex-col gap-3">
        <p class="text-sm text-cape-neutral-600 dark:text-cape-neutral-400">Add the label printer to the packing station:</p>
        <CodeBlock code="parcelkit printers add --station packing-2 --model LX-410" />
    </div>
</template>
