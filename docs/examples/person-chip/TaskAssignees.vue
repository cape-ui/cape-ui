<script setup>
import { reactive } from 'vue';
import { Button, PersonChip } from '@cape-ui/cape-ui/vue';

const me = 'Tove Sandvik';

const tasks = reactive([
    { title: 'Photograph the spring collection', people: ['Emre Aydin', 'Lucía Paredes'] },
    { title: 'Check the returns of week 11', people: ['Kofi Mensah'] },
    { title: 'Write the care instructions for wool', people: [] },
]);

function take(task) {
    task.people.push(me);
}
</script>

<template>
    <div class="max-w-xl divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="task in tasks" :key="task.title" class="flex items-center gap-3 py-2.5">
            <span class="flex-1 text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ task.title }}</span>
            <span class="flex flex-wrap justify-end gap-1">
                <PersonChip v-for="name in task.people" :key="name" :name="name" />
                <span v-if="!task.people.length" class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Nobody yet</span>
            </span>
            <Button size="xs" variant="secondary" :disabled="task.people.includes(me)" @click="take(task)">Take over</Button>
        </div>
    </div>
</template>
