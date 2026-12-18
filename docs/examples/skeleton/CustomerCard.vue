<script setup>
import { onMounted, ref } from 'vue';
import { Avatar, Button, Card, Skeleton } from '@cape-ui/cape-ui/vue';

const customer = ref(null);

async function load() {
    customer.value = null;
    await new Promise((resolve) => setTimeout(resolve, 1800));
    customer.value = { name: 'Rosalind Achterberg', company: 'Achterberg Bicycles, Utrecht', note: 'Customer since 2019. Orders spare parts every month and pays within a week.' };
}

onMounted(load);
</script>

<template>
    <Card :interactive="false" class="max-w-sm" :aria-busy="!customer">
        <div v-if="customer" class="space-y-3">
            <div class="flex items-center gap-3">
                <Avatar :name="customer.name" size="lg" />
                <div>
                    <div class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ customer.name }}</div>
                    <div class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ customer.company }}</div>
                </div>
            </div>
            <div class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">{{ customer.note }}</div>
            <Button variant="secondary" size="sm" @click="load">Load again</Button>
        </div>
        <div v-else class="space-y-3">
            <div class="flex items-center gap-3">
                <Skeleton variant="circle" :width="40" />
                <Skeleton variant="text" :lines="2" width="12rem" />
            </div>
            <Skeleton variant="text" :lines="2" />
            <Skeleton :width="96" :height="32" />
        </div>
    </Card>
</template>
