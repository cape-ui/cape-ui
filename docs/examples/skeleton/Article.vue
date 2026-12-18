<script setup>
import { ref } from 'vue';
import { Skeleton, Switch } from '@cape-ui/cape-ui/vue';

const loading = ref(true);
</script>

<template>
    <div class="max-w-md space-y-4">
        <label class="flex items-center gap-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            <Switch v-model="loading" /> Still loading
        </label>
        <template v-if="loading">
            <Skeleton :height="160" rounded="rounded-cape-card" />
            <Skeleton width="60%" :height="20" />
            <Skeleton variant="text" :lines="4" />
        </template>
        <template v-else>
            <div class="h-40 rounded-cape-card bg-gradient-to-br from-sky-300 to-emerald-500"></div>
            <div class="h-5 font-semibold leading-5 text-cape-neutral-900 dark:text-cape-neutral-100">A weekend on the Halvøya coast path</div>
            <div class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">Thirty-one kilometres of cliffs, two ferries and one bakery that opens at six. We walked it in late May, when the path is dry and the huts are still half empty.</div>
        </template>
    </div>
</template>
