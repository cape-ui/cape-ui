<script setup>
import { computed, reactive } from 'vue';
import { SortButton } from '@cape-ui/cape-ui/vue';

const crews = [
    { name: 'Harbour Rowing Club', races: 14, wins: 9, best: 412 },
    { name: 'Saltmarsh Scullers', races: 12, wins: 4, best: 431 },
    { name: 'Greywater Eights', races: 15, wins: 11, best: 405 },
    { name: 'Lantern Quay Crew', races: 9, wins: 2, best: 447 },
    { name: 'Osprey Boat Club', races: 13, wins: 7, best: 419 },
];

const state = reactive({ sort: 'wins', dir: 'desc' });

function setSort(field) {
    state.dir = state.sort === field && state.dir === 'desc' ? 'asc' : 'desc';
    state.sort = field;
}

const sorted = computed(() => {
    const direction = state.dir === 'asc' ? 1 : -1;

    return [...crews].sort((a, b) => (a[state.sort] > b[state.sort] ? 1 : -1) * direction);
});

const time = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
</script>

<template>
    <div class="overflow-x-auto rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <table class="mb-0 min-w-full text-sm">
            <thead>
                <tr class="bg-cape-neutral-50 text-left text-xs font-semibold text-cape-neutral-500 dark:bg-white/5 dark:text-cape-neutral-400">
                    <th class="px-4 py-2"><SortButton field="name" label="Crew" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                    <th class="px-4 py-2 text-right"><SortButton field="races" label="Races rowed" short="R" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                    <th class="px-4 py-2 text-right"><SortButton field="wins" label="Races won" short="W" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                    <th class="px-4 py-2 text-right"><SortButton field="best" label="Best time" :sort="state.sort" :dir="state.dir" @sort="setSort" /></th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="crew in sorted" :key="crew.name" class="border-t border-cape-neutral-100 dark:border-white/10">
                    <td class="px-4 py-2 font-medium">{{ crew.name }}</td>
                    <td class="px-4 py-2 text-right tabular-nums">{{ crew.races }}</td>
                    <td class="px-4 py-2 text-right tabular-nums">{{ crew.wins }}</td>
                    <td class="px-4 py-2 text-right tabular-nums">{{ time(crew.best) }}</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
