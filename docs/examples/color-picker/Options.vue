<script setup>
import { ref } from 'vue';
import { ColorPicker } from '@cape-ui/cape-ui/vue';

const colour = ref('#0d9488');
const veil = ref('#0d948880');
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="alpha"><ColorPicker v-model="veil" alpha class="w-44" /></Named>
        <Named name="copyable" off><ColorPicker v-model="colour" :copyable="false" class="w-44" /></Named>
        <Named name="disabled"><ColorPicker v-model="colour" disabled class="w-44" /></Named>
    </div>
</template>
