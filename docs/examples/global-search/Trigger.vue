<script setup>
import { computed, ref } from 'vue';
import { Modal, SearchTrigger, TextField } from '@cape-ui/cape-ui/vue';

const commands = ['Create an order', 'Print today’s packing lists', 'Invite a colleague', 'Export customers as CSV', 'Switch warehouse'];

const open = ref(false);
const term = ref('');
const last = ref('');

const found = computed(() => commands.filter((command) => command.toLowerCase().includes(term.value.trim().toLowerCase())));

function run(command) {
    last.value = command;
    term.value = '';
    open.value = false;
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <div class="w-56">
            <SearchTrigger label="Run a command" shortcut="⇧P" @open="open = true" />
        </div>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ last ? `Ran “${last}”` : 'Nothing run yet' }}</span>

        <Modal :open="open" title="Commands" size="sm" align="top" @close="open = false">
            <TextField v-model="term" placeholder="Type a command" aria-label="Command" />
            <div class="mt-3 flex flex-col">
                <button v-for="command in found" :key="command" type="button" class="rounded-cape-menu px-2 py-2 text-left text-sm hover:bg-cape-neutral-100 dark:hover:bg-white/10" @click="run(command)">{{ command }}</button>
                <span v-if="found.length === 0" class="px-2 py-4 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No command matches.</span>
            </div>
        </Modal>
    </div>
</template>
