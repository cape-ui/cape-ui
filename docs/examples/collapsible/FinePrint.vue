<script setup>
import { ref } from 'vue';
import { Collapsible } from '@cape-ui/cape-ui/vue';

const open = ref(false);
</script>

<template>
    <div class="max-w-md space-y-2">
        <div class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">Standard delivery · € 4.90 · arrives Thursday</div>
        <Collapsible v-model:open="open" label="How the delivery date is worked out">
            Orders placed before 14:00 leave the warehouse in Gothenburg the same day. The carrier needs two working days within Scandinavia and three to four elsewhere in Europe.
        </Collapsible>
    </div>
</template>
