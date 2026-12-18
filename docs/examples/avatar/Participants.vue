<script setup>
import { computed, ref } from 'vue';
import { Avatar, Button } from '@cape-ui/cape-ui/vue';

const invited = ['Liv Bergström', 'Mateo Quiroga', 'Anouk de Wit', 'Farid Samadi', 'Greta Holm', 'Oisín Brennan', 'Thandi Mokoena'];
const joined = ref(3);

const shown = computed(() => invited.slice(0, Math.min(joined.value, 4)));
const more = computed(() => Math.max(0, joined.value - 4));
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <div class="flex -space-x-1">
            <Avatar v-for="name in shown" :key="name" :name="name" :alt="name" class="ring-2 ring-white dark:ring-cape-neutral-950" />
            <span v-if="more" class="relative inline-flex h-8 items-center rounded-full bg-cape-neutral-100 px-2 text-xs font-medium text-cape-neutral-600 ring-2 ring-white dark:bg-cape-neutral-800 dark:text-cape-neutral-300 dark:ring-cape-neutral-950">+{{ more }}</span>
        </div>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ joined }} of {{ invited.length }} have joined the weekly planning</span>
        <Button size="sm" variant="secondary" :disabled="joined === invited.length" @click="joined += 1">Let the next one in</Button>
    </div>
</template>
