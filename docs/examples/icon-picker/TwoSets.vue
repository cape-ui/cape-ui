<script setup>
import { h, ref } from 'vue';
import { Icon, IconPicker } from '@cape-ui/cape-ui/vue';

function shape(children) {
    return () => h('svg', { viewBox: '0 0 24 24', fill: 'currentColor' }, children);
}

const shapes = {
    circle: shape([h('circle', { cx: 12, cy: 12, r: 8 })]),
    square: shape([h('rect', { x: 5, y: 5, width: 14, height: 14, rx: 2 })]),
    triangle: shape([h('path', { d: 'M12 4 21 20H3Z' })]),
    diamond: shape([h('path', { d: 'M12 3 21 12 12 21 3 12Z' })]),
    ring: shape([h('path', { 'fill-rule': 'evenodd', d: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z' })]),
};
const glyphs = Object.fromEntries(
    ['solid:copy', 'solid:download', 'solid:filter', 'solid:search', 'solid:star', 'outline:sun']
        .map((name) => [name.split(':')[1], () => h(Icon, { name: `cape:${name}` })]),
);

function set(value, label, components) {
    return {
        value,
        label,
        owns: (name) => name.startsWith(`${value}-`),
        load: async () => {
            await new Promise((resolve) => setTimeout(resolve, 500));
            return Object.entries(components).map(([name, component]) => ({ value: `${value}-${name}`, label: name, component }));
        },
    };
}

const sets = [set('shape', 'Shapes', shapes), set('glyph', 'Glyphs', glyphs)];
const icon = ref('');
</script>

<template>
    <div class="flex w-full max-w-md items-center gap-4">
        <IconPicker
            v-model="icon"
            :sets="sets"
            :columns="6"
            :width="340"
            :labels="{ placeholder: 'Pick a marker', search: 'Search markers', clear: 'Remove marker', empty: 'No marker with that name' }"
            class="flex-1"
        />
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ icon ? `Stored as "${icon}"` : 'No marker chosen' }}</span>
    </div>
</template>
