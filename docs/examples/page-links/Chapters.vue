<script setup>
import { computed, ref } from 'vue';
import { PageLinks } from '@cape-ui/cape-ui/vue';

const chapters = [
    { label: 'Unpacking the press', href: '#/guide/unpacking', text: 'Lift the Corvin 3 by the two side rails, never by the lever.' },
    { label: 'Levelling the bed', href: '#/guide/levelling', text: 'Turn the four feet until the bubble rests between the marks.' },
    { label: 'Inking for the first time', href: '#/guide/inking', text: 'A pea of ink is enough for the first forty sheets.' },
    { label: 'Your first print', href: '#/guide/first-print', text: 'Lay the sheet against the guides and pull the lever in one movement.' },
];

const position = ref(1);
const chapter = computed(() => chapters[position.value]);

function open(link, event) {
    event.preventDefault();
    position.value = chapters.indexOf(link);
}
</script>

<template>
    <div class="max-w-xl">
        <p class="text-xs font-medium text-cape-neutral-500 dark:text-cape-neutral-400">Chapter {{ position + 1 }} of {{ chapters.length }}</p>
        <p class="mt-1 text-base font-semibold text-cape-neutral-950 dark:text-white">{{ chapter.label }}</p>
        <p class="mt-1 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">{{ chapter.text }}</p>
        <PageLinks :previous="chapters[position - 1] ?? null" :next="chapters[position + 1] ?? null" class="mt-6" @navigate="open" />
    </div>
</template>
