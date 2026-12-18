<script setup>
import { ref } from 'vue';
import { Button, Separator } from '@cape-ui/cape-ui/vue';

const last = ref('Nothing done yet');
</script>

<template>
    <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" @click="last = 'Undone'">Undo</Button>
            <Button variant="ghost" size="sm" @click="last = 'Redone'">Redo</Button>
            <Separator orientation="vertical" />
            <Button variant="ghost" size="sm" @click="last = 'Duplicated'">Duplicate</Button>
            <Button variant="ghost" size="sm" @click="last = 'Moved to the archive'">Archive</Button>
            <Separator orientation="vertical" />
            <Button variant="ghost" size="sm" @click="last = 'Shared with the team'">Share</Button>
        </div>
        <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ last }}</div>
    </div>
</template>
