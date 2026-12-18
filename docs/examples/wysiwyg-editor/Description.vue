<script setup>
import { computed, ref } from 'vue';
import { Button, FormField } from '@cape-ui/cape-ui/vue';
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';

const stored = '<p>Hand-thrown mug in <strong>speckled stoneware</strong>.</p><ul><li>Holds 320 ml</li><li>Dishwasher safe</li></ul>';

const description = ref(stored);
const saved = ref(stored);
const saving = ref(false);

const length = computed(() => description.value.replace(/<[^>]+>/g, '').length);
const error = computed(() => (length.value > 600 ? 'Keep the description under 600 characters.' : ''));

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    saved.value = description.value;
    saving.value = false;
}
</script>

<template>
    <FormField label="Description" :hint="`${length} / 600`" :error="error">
        <WysiwygEditor v-model="description" />
    </FormField>
    <Button class="mt-3" variant="primary" :loading="saving" :disabled="description === saved || Boolean(error)" @click="save">
        Save description
    </Button>
</template>
