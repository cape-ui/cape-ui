<script setup>
import { reactive, ref } from 'vue';
import { NavTree, OptionStrip } from '@cape-ui/cape-ui/vue';

const settings = [
    { key: 'listStyle', label: 'List style', values: ['none', 'dots', 'line', 'branches', 'rings', 'bullets'] },
    { key: 'highlight', label: 'Highlight', values: ['none', 'soft', 'solid'] },
    { key: 'highlightColor', label: 'Highlight colour', values: ['primary', 'neutral'] },
    { key: 'textColor', label: 'Text colour', values: ['primary', 'neutral'] },
    { key: 'groupSurface', label: 'Group surface', values: ['none', 'filled', 'bordered'] },
    { key: 'headings', label: 'Headings', values: ['strong', 'muted'] },
];

const look = reactive({ listStyle: 'branches', highlight: 'soft', highlightColor: 'primary', textColor: 'primary', groupSurface: 'none', headings: 'muted' });

const groups = [
    {
        label: 'Greenhouse',
        icon: 'cape:outline:sun',
        items: [
            { label: 'Seedlings', href: '#/seedlings', badge: '6', badgeVariant: 'filled' },
            { label: 'Watering', href: '#/watering' },
            { label: 'Climate', href: '#/climate' },
        ],
    },
    {
        label: 'Orders',
        icon: 'cape:outline:folder',
        items: [
            { label: 'Open', href: '#/open' },
            { label: 'Delivered', href: '#/delivered' },
        ],
    },
];

const current = ref('#/watering');

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-8">
        <NavTree :groups="groups" :current="current" v-bind="look" class="w-64" @navigate="open" />
        <div class="flex flex-col items-start gap-3">
            <div v-for="setting in settings" :key="setting.key" class="flex flex-col items-start gap-1">
                <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ setting.label }}</span>
                <OptionStrip v-model="look[setting.key]" size="sm" :aria-label="setting.label" :options="setting.values.map((value) => ({ value, label: value }))" />
            </div>
        </div>
    </div>
</template>
