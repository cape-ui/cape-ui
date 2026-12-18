<script setup>
import { computed } from 'vue';
import IconPicker from './IconPicker.vue';
import NamedHeroicon from './NamedHeroicon.vue';
import { heroiconSets } from './heroiconSets.js';
import { useTranslator } from '../context/translator.js';

const { t } = useTranslator();

const props = defineProps({
    /** The chosen icon by name, such as `heroicon-o-home`. Empty when none is chosen. */
    modelValue: { type: String, default: '' },
    /** Locks the picker; the icon can be neither changed nor removed. */
    disabled: { type: Boolean, default: false },
    /** The Heroicons styles offered as tabs: `o` outline, `s` solid, `m` mini, `c` micro. */
    styles: { type: Array, default: () => ['o', 's'] },
    /** Replaces single texts. Keys: placeholder, search, clear, empty, and the tab names outline, solid, mini, micro. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** The name of the picked icon, such as `heroicon-o-home`, or an empty string once removed. */
    'update:modelValue',
]);

const sets = computed(() => heroiconSets(props.styles, { outline: t('Outline'), solid: t('Solid'), mini: t('Mini'), micro: t('Micro'), ...props.labels }));
</script>

<template>
    <IconPicker
        :model-value="modelValue"
        :sets="sets"
        :disabled="disabled"
        :labels="labels"
        @update:model-value="emit('update:modelValue', $event)">
        <template #selected="{ value }">
            <NamedHeroicon :name="value" class="h-5 w-5 shrink-0 text-cape-primary-500 dark:text-cape-primary-400" />
        </template>
    </IconPicker>
</template>
