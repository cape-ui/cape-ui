<script setup>
import { computed, ref } from 'vue';
import { SearchInput } from '@cape-ui/cape-ui/vue';

const stations = [
    { name: 'Alderbrook', line: 'Coast line', platforms: 2 },
    { name: 'Finchley Weir', line: 'Valley line', platforms: 1 },
    { name: 'Great Marlow Road', line: 'Coast line', platforms: 4 },
    { name: 'Hollin Cross', line: 'Valley line', platforms: 3 },
    { name: 'Larkspur Halt', line: 'Moor line', platforms: 1 },
    { name: 'Saltby Junction', line: 'Coast line', platforms: 6 },
    { name: 'Wetherden', line: 'Moor line', platforms: 2 },
];

const term = ref('');

const found = computed(() => {
    const needle = term.value.trim().toLowerCase();

    return stations.filter((station) => `${station.name} ${station.line}`.toLowerCase().includes(needle));
});
</script>

<template>
    <div class="space-y-3">
        <SearchInput v-model="term" placeholder="Search station or line…" @clear="term = ''" />
        <div class="divide-y divide-cape-neutral-100 rounded-cape-card text-sm ring-1 ring-cape-neutral-200 dark:divide-white/10 dark:ring-white/10">
            <div v-for="station in found" :key="station.name" class="flex justify-between gap-3 px-4 py-2">
                <span class="font-medium">{{ station.name }}</span>
                <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ station.line }} · {{ station.platforms }} platforms</span>
            </div>
            <div v-if="found.length === 0" class="px-4 py-6 text-center text-cape-neutral-500 dark:text-cape-neutral-400">No station matches “{{ term }}”.</div>
        </div>
    </div>
</template>
