<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import { Button } from '@cape-ui/cape-ui/vue';
import IconFlag from './IconFlag.vue';

const { page, theme } = useData();

const href = computed(() => {
    const report = new URLSearchParams({
        title: `Docs: ${page.value.title}`,
        body: `Page: ${theme.value.repository}/blob/main/docs/${page.value.relativePath}\n\n`,
    });

    return `${theme.value.repository}/issues/new?${report}`;
});
</script>

<template>
    <div class="flex justify-end">
        <Button variant="ghost" size="sm" :href="href" target="_blank">
            <template #icon><IconFlag /></template>
            Report a problem
        </Button>
    </div>
</template>
