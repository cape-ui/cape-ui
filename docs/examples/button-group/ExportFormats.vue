<script setup>
import { ref } from 'vue';
import { Button, ButtonGroup } from '@cape-ui/cape-ui/vue';

const busy = ref('');
const result = ref('Quarterly report, 248 rows');

async function exportAs(format) {
    busy.value = format;
    await new Promise((resolve) => setTimeout(resolve, 900));
    busy.value = '';
    result.value = `quarterly-report.${format.toLowerCase()} is ready`;
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <ButtonGroup class="radius-pill" aria-label="Export format">
            <Button v-for="format in ['CSV', 'XLSX', 'PDF']" :key="format" variant="outlined" :loading="busy === format" :disabled="busy !== '' && busy !== format" @click="exportAs(format)">
                {{ format }}
            </Button>
        </ButtonGroup>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ result }}</span>
    </div>
</template>
