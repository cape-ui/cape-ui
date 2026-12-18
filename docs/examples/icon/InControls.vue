<script setup>
import { ref } from 'vue';
import { Button, Icon, IconButton } from '@cape-ui/cape-ui/vue';

const starred = ref(false);
const dark = ref(true);
const downloading = ref(false);

async function download() {
    downloading.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    downloading.value = false;
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-3">
        <Button variant="secondary" :disabled="downloading" @click="download">
            <template #icon><Icon :name="downloading ? 'cape:outline:spinner' : 'cape:solid:download'" class="h-4 w-4" :class="downloading ? 'animate-spin' : ''" /></template>
            {{ downloading ? 'Preparing report' : 'Download report' }}
        </Button>
        <IconButton :label="starred ? 'Remove from favourites' : 'Add to favourites'" @click="starred = !starred">
            <Icon name="cape:solid:star" class="h-5 w-5" :class="starred ? 'text-cape-warning-500 dark:text-cape-warning-400' : ''" />
        </IconButton>
        <IconButton :label="dark ? 'Switch to light' : 'Switch to dark'" @click="dark = !dark">
            <Icon :name="dark ? 'cape:outline:moon' : 'cape:outline:sun'" class="h-5 w-5" />
        </IconButton>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ starred ? 'In your favourites' : 'Not a favourite' }}</span>
    </div>
</template>
