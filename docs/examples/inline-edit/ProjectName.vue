<script setup>
import { ref } from 'vue';
import { InlineEdit } from '@cape-ui/cape-ui/vue';

const taken = ['atlas', 'harbour relaunch', 'spring catalogue'];
const name = ref('Autumn campaign');
const saving = ref(false);
const error = ref('');

async function rename(next) {
    saving.value = true;
    error.value = '';
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (next === null) {
        error.value = 'A project needs a name.';
    } else if (taken.includes(next.toLowerCase())) {
        error.value = `There already is a project called “${next}”.`;
    } else {
        name.value = next;
    }

    saving.value = false;
}
</script>

<template>
    <div class="max-w-xl">
        <p class="text-xs uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">Project</p>
        <div class="flex min-h-10 items-center">
            <InlineEdit :value="name" :parts="[{ key: '', width: 'w-64' }]" size="lg" label="Rename project" :saving="saving" :error="error" @save="rename" @cancel="error = ''" />
        </div>
        <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">12 tasks · led by Amara Lindqvist · due in October</p>
    </div>
</template>
