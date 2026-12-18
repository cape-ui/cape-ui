<script setup>
import { ref } from 'vue';
import { ColorPicker, FormField } from '@cape-ui/cape-ui/vue';

const colour = ref('#c2410c');
</script>

<template>
    <div class="flex flex-wrap items-end gap-8">
        <FormField label="Brand colour" description="Used for buttons and links in your booking page.">
            <ColorPicker v-model="colour" />
        </FormField>
        <div class="rounded-cape-card p-4 ring-1 ring-cape-neutral-200 dark:ring-white/10">
            <div class="text-sm font-medium text-cape-neutral-900 dark:text-white">Juniper Street Barbers</div>
            <div class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                Next free chair: <span class="font-medium underline" :style="{ color: colour }">today, 16:40</span>
            </div>
            <span class="mt-3 inline-block rounded-cape-control px-3 py-1.5 text-sm font-medium text-white" :style="{ backgroundColor: colour }">Book a cut</span>
        </div>
    </div>
</template>
