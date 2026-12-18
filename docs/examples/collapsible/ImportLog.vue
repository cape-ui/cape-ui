<script setup>
import { reactive, ref } from 'vue';
import { Button, Collapsible, provideIcons } from '@cape-ui/cape-ui/vue';

const outline = (d) => ({ box: '0 0 24 24', stroke: true, html: `<path stroke-linecap="round" stroke-linejoin="round" d="${d}" />` });

provideIcons({
    done: outline('m4.5 12.75 6 6 9-13.5'),
    failed: outline('M6 18 18 6M6 6l12 12'),
    waiting: outline('M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'),
    running: outline('M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99'),
});

const blueprint = [
    { label: 'Read contacts.csv', details: '1,248 rows, 6 columns. Separator: semicolon.' },
    { label: 'Match columns', details: 'Name, Email, Company and City were matched. "Fax" was skipped.' },
    { label: 'Create contacts', details: '1,231 contacts created.\n17 rows have no email address and were left out.', fails: true },
];
const steps = reactive(blueprint.map((step) => ({ ...step, state: 'waiting', open: false })));
const busy = ref(false);

async function run() {
    busy.value = true;
    steps.forEach((step) => Object.assign(step, { state: 'waiting', open: false }));

    for (const step of steps) {
        step.state = 'running';
        await new Promise((resolve) => setTimeout(resolve, 1100));
        step.state = step.fails ? 'failed' : 'done';
        step.open = Boolean(step.fails);
    }

    busy.value = false;
}
</script>

<template>
    <div class="max-w-md space-y-2">
        <Collapsible v-for="step in steps" :key="step.label" v-model:open="step.open" :label="step.label" :icon="step.state" :spinning="step.state === 'running'" :variant="step.state === 'failed' ? 'danger' : 'neutral'">
            <template v-if="step.state === 'done' || step.state === 'failed'" #default>{{ step.details }}</template>
        </Collapsible>
        <Button variant="secondary" size="sm" :loading="busy" class="mt-2" @click="run">Run the import</Button>
    </div>
</template>
