<script setup>
import { reactive } from 'vue';
import { Collapsible, Icon } from '@cape-ui/cape-ui/vue';

const open = reactive({ open: true, icon: false, spinning: false, neutral: false, danger: false });
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-5">
        <Named name="open" class="w-56">
            <Collapsible v-model:open="open.open" label="Opening hours" class="w-full">Monday to Saturday, 08:00 to 18:00.</Collapsible>
        </Named>
        <Named name="icon" class="w-56">
            <Collapsible v-model:open="open.icon" label="Backup finished" class="w-full">
                <template #icon><Icon name="cape:solid:check-mark" class="h-4 w-4" /></template>
                412 files, 3.8 GB.
            </Collapsible>
        </Named>
        <Named name="spinning" class="w-56">
            <Collapsible v-model:open="open.spinning" label="Copying the photos" spinning class="w-full">
                <template #icon><Icon name="cape:outline:spinner" class="animate-spin h-4 w-4" /></template>
                218 of 640 photos copied.
            </Collapsible>
        </Named>
        <Named name="neutral" class="w-56">
            <Collapsible v-model:open="open.neutral" label="Two rows skipped" variant="neutral" class="w-full">
                <template #icon><Icon name="cape:solid:x-mark" class="h-4 w-4" /></template>
                Both rows were empty.
            </Collapsible>
        </Named>
        <Named name="danger" class="w-56">
            <Collapsible v-model:open="open.danger" label="Upload failed" variant="danger" class="w-full">
                <template #icon><Icon name="cape:solid:x-mark" class="h-4 w-4" /></template>
                The server did not answer within 30 seconds.
            </Collapsible>
        </Named>
    </div>
</template>
