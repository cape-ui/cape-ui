<script setup>
import { ref } from 'vue';
import { GlobalSearch, provideHttpClient, provideNavigator } from '@cape-ui/cape-ui/vue';
import { createSearchClient } from '../_support/search.js';

const opened = ref('');

provideHttpClient(createSearchClient());
provideNavigator((url) => (opened.value = url));
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <div class="w-64">
            <GlobalSearch search-url="/api/search" recent-url="/api/search/recent" />
        </div>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ opened ? `The application would now open ${opened}` : 'Try “cycle”, “SO-41” or “porto”' }}
        </span>
    </div>
</template>
