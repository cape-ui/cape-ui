<script>
const reported = new Set();
</script>

<script setup>
import { computed, watchEffect } from 'vue';
import { BUILTIN_ICON_PREFIX, BUILTIN_ICONS } from '../../core/icons/builtin.js';
import { useIcons } from './icons.js';

const props = defineProps({
    /** A name of the application's set, or `cape:<name>` for a glyph the package ships. */
    name: { type: String, required: true },
});

const icons = useIcons();

const def = computed(() => {
    if (icons[props.name]) {
        return icons[props.name];
    }

    return props.name.startsWith(BUILTIN_ICON_PREFIX) ? BUILTIN_ICONS[props.name.slice(BUILTIN_ICON_PREFIX.length)] ?? null : null;
});

watchEffect(() => {
    if (!import.meta.env?.DEV || def.value || !props.name || reported.has(props.name)) {
        return;
    }

    reported.add(props.name);
    console.warn(
        props.name.startsWith(BUILTIN_ICON_PREFIX)
            ? `[cape] <Icon name="${props.name}"> names no built-in glyph; BUILTIN_ICONS lists the ones there are.`
            : `[cape] <Icon name="${props.name}"> found no icon of that name; register it with provideIcons().`,
    );
});

const strokeWidth = computed(() => (def.value.stroke === true ? 1.5 : def.value.stroke));
</script>

<template>
    <svg
        v-if="def"
        class="cape-icon"
        :data-icon="name"
        :viewBox="def.box"
        :fill="def.stroke ? 'none' : 'currentColor'"
        :stroke="def.stroke ? 'currentColor' : undefined"
        :stroke-width="def.stroke ? strokeWidth : undefined"
        aria-hidden="true"
        v-html="def.html"
    />
</template>
