<script setup>
import { ref } from 'vue';
import { ColorPicker, FormField } from '@cape-ui/cape-ui/vue';

const overlay = ref('#0f172a99');
</script>

<template>
    <div class="flex flex-wrap items-end gap-8">
        <FormField label="Overlay on the cover photo" :hint="overlay">
            <ColorPicker v-model="overlay" alpha />
        </FormField>
        <div class="relative h-24 w-64 overflow-hidden rounded-cape-card" style="background: linear-gradient(120deg, #f59e0b, #ec4899 55%, #6366f1)">
            <div class="absolute inset-0 flex items-end p-3" :style="{ backgroundColor: overlay }">
                <span class="text-sm font-semibold text-white">Autumn market, 12 October</span>
            </div>
        </div>
    </div>
</template>
