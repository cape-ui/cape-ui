<script setup>
import { computed, ref } from 'vue';
import { Pagination } from '@cape-ui/cape-ui/vue';

const PEOPLE = ['Ines Calloway', 'Tobias Renner', 'Maud Okafor', 'Levi Strand'];
const ACTIONS = ['changed the delivery address of', 'approved the refund for', 'added a note to', 'reopened'];

const entries = Array.from({ length: 137 }, (_, index) => ({
    id: index + 1,
    text: `${PEOPLE[index % PEOPLE.length]} ${ACTIONS[(index * 3) % ACTIONS.length]} order SO-${4100 + ((index * 11) % 64)}`,
}));

const page = ref(1);
const perPage = ref(5);

const meta = computed(() => {
    const lastPage = Math.ceil(entries.length / perPage.value);
    const from = (page.value - 1) * perPage.value;

    return { paginated: true, total: entries.length, page: page.value, perPage: perPage.value, lastPage, from: from + 1, to: Math.min(from + perPage.value, entries.length) };
});

const shown = computed(() => entries.slice(meta.value.from - 1, meta.value.to));

function setPerPage(value) {
    perPage.value = Number(value);
    page.value = 1;
}
</script>

<template>
    <div class="overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <div class="divide-y divide-cape-neutral-100 text-sm dark:divide-white/10">
            <div v-for="entry in shown" :key="entry.id" class="flex gap-3 px-4 py-2">
                <span class="w-8 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ entry.id }}</span>
                {{ entry.text }}
            </div>
        </div>
        <Pagination :meta="meta" :per-page="perPage" :per-page-options="[5, 10, 20]" @page-change="page = $event" @per-page-change="setPerPage" />
    </div>
</template>
