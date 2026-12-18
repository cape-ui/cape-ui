<script setup>
import { computed, ref } from 'vue';
import { Breadcrumbs, Button } from '@cape-ui/cape-ui/vue';

const tree = {
    Documents: ['Contracts', 'Floor plans'],
    Contracts: ['2025', '2026'],
    'Floor plans': ['Warehouse north'],
    2026: ['Signed'],
};

const path = ref(['Documents', 'Contracts']);

const items = computed(() => path.value.map((label, depth) => ({ label, href: `#/files/${depth}`, depth })));
const folders = computed(() => tree[path.value.at(-1)] ?? []);

function climb(item, event) {
    event.preventDefault();
    path.value = path.value.slice(0, item.depth + 1);
}
</script>

<template>
    <div class="flex max-w-xl flex-col gap-4">
        <Breadcrumbs :items="items" @navigate="climb" />
        <div v-if="folders.length" class="flex flex-wrap gap-2">
            <Button v-for="folder in folders" :key="folder" variant="outlined" size="sm" @click="path = [...path, folder]">{{ folder }}</Button>
        </div>
        <p v-else class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No folders in here. Go back up through the trail.</p>
    </div>
</template>
