<script setup>
import { ref } from 'vue';
import { Button } from '@cape-ui/cape-ui/vue';
import FreeView from '../../../src/blocks/vue/free-view/FreeView.vue';
import ListView from '../../../src/blocks/vue/list-view/ListView.vue';

const block = ref(new URLSearchParams(location.search).get('block') ?? 'list');

const scopes = [
    { key: 'all', label: 'All' },
    { key: 'open', label: 'Open' },
    { key: 'paid', label: 'Paid' },
];

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'paid', label: 'Paid' },
    { value: 'void', label: 'Void' },
];

const remembered = ref([]);

const figures = [
    { key: 'received', label: 'Received today', value: '128', href: '#received' },
    { key: 'open', label: 'Still open', value: '14' },
    { key: 'pace', label: 'Per hour', value: '21.5' },
];

const settings = ref({ name: 'Inbound', dailyGoal: 120, notify: true });
const errors = ref({});
const saved = ref(null);

function save(next) {
    if (next.name.trim() === '') {
        errors.value = { name: 'A name is required.' };

        return;
    }

    errors.value = {};
    settings.value = next;
    saved.value = next;
}
</script>

<template>
    <main class="p-6">
        <ListView
            v-if="block === 'list'"
            title="Invoices"
            data-url="/invoices"
            view-store-url="/invoices/views"
            view-url="/invoices/views/__REF__"
            :scopes="scopes"
            :statuses="statuses"
            storage-key="preview-invoices"
            @remember="remembered.push($event)"
        >
            <template #actions><Button variant="cta">New invoice</Button></template>
        </ListView>

        <FreeView
            v-else
            title="Inbound Performance"
            description="How much arrived today, and what the team aims for."
            :figures="figures"
            :values="settings"
            :errors="errors"
            @save="save"
        />

        <output id="remembered" class="sr-only">{{ JSON.stringify(remembered) }}</output>
        <output id="saved" class="sr-only">{{ JSON.stringify(saved) }}</output>
    </main>
</template>
