<script setup>
import { ref } from 'vue';
import { Badge, Button, Sheet } from '@cape-ui/cape-ui/vue';

const tickets = ref([
    { id: 'T-4812', subject: 'Invoice shows the wrong VAT rate', from: 'Elif Brandt, Kupferhof Bakery', text: 'Our March invoice lists 19 % instead of 7 % for the bread subscription. Could you correct it and send a new copy?', done: false },
    { id: 'T-4815', subject: 'Cannot add a second delivery address', from: 'Tomas Wieland, Atelier Nord', text: 'The form accepts the address but it never shows up in the list afterwards.', done: false },
]);
const current = ref(null);

function resolve() {
    current.value.done = true;
    current.value = null;
}
</script>

<template>
    <div class="w-full max-w-md divide-y divide-cape-neutral-200 dark:divide-white/10">
        <button
            v-for="ticket in tickets"
            :key="ticket.id"
            type="button"
            class="flex w-full items-center gap-3 py-2 text-left text-sm hover:text-cape-primary-600 dark:hover:text-cape-primary-400"
            @click="current = ticket"
        >
            <span class="w-14 shrink-0 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ ticket.id }}</span>
            <span class="min-w-0 flex-1 truncate text-cape-neutral-900 dark:text-cape-neutral-100">{{ ticket.subject }}</span>
            <Badge :variant="ticket.done ? 'success' : 'warning'">{{ ticket.done ? 'Resolved' : 'Open' }}</Badge>
        </button>
    </div>

    <Sheet
        :open="current !== null"
        side="right"
        panel-class="w-full max-w-lg"
        :title="current?.subject"
        :description="current?.from"
        close-label="Close"
        divided
        body-class="p-4"
        @close="current = null"
    >
        <p class="text-sm leading-6 text-cape-neutral-700 dark:text-cape-neutral-300">{{ current?.text }}</p>

        <template #footer>
            <Button variant="secondary" @click="current = null">Later</Button>
            <Button variant="cta" class="ml-auto" :disabled="current?.done" @click="resolve">Mark as resolved</Button>
        </template>
    </Sheet>
</template>
