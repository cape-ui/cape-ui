<script setup>
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { data as pages } from '../search.data';

const { theme } = useData();

const groups = computed(() =>
    theme.value.sidebar
        .filter((group) => group.items.every((item) => item.link.startsWith('/components/') && item.link !== '/components/'))
        .map((group) => ({
            label: group.text,
            items: group.items.map((item) => ({
                label: item.text,
                href: withBase(item.link),
                description: pages.find((page) => page.url === item.link)?.description ?? '',
            })),
        })),
);
</script>

<template>
    <div class="not-prose flex flex-col gap-8" data-prose-reset>
        <section v-for="group in groups" :key="group.label">
            <h2 class="mb-3 text-base font-semibold text-cape-neutral-950 dark:text-white">{{ group.label }}</h2>
            <div class="grid gap-3" style="grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr))">
                <a
                    v-for="item in group.items"
                    :key="item.href"
                    :href="item.href"
                    class="block rounded-xl p-3 ring-1 ring-cape-neutral-200 transition-colors hover:bg-cape-neutral-50 dark:ring-white/10 dark:hover:bg-white/5"
                >
                    <span class="block text-sm font-medium text-cape-neutral-950 dark:text-white">{{ item.label }}</span>
                    <span class="mt-0.5 block text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ item.description }}</span>
                </a>
            </div>
        </section>
    </div>
</template>
