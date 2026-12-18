<script setup>
import { computed, ref, watch } from 'vue';
import { Content, useData, useRoute, withBase } from 'vitepress';
import { AppShell, Breadcrumbs, Button, NavTree, PageFooter, OptionStrip, PageLinks, Prose, TableOfContents } from '@cape-ui/cape-ui/vue';
import HomePage from '../../../src/blocks/vue/home/HomePage.vue';
import DesignSwitch from './components/DesignSwitch.vue';
import DocFrameworks from './components/DocFrameworks.vue';
import DocSearch from './components/DocSearch.vue';

const { site, theme, frontmatter, page, isDark } = useData();

const SCHEMES = [{ value: false, label: 'Light' }, { value: true, label: 'Dark' }];
const route = useRoute();

const navigationOpen = ref(false);

const isHome = computed(() => frontmatter.value.layout === 'home');
const isComponentPage = computed(() => Boolean(frontmatter.value.group));
const logo = computed(() => withBase(isDark.value ? theme.value.logo.dark : theme.value.logo.light));
const currentPath = computed(() => route.path.replace(/(index)?\.html$/, '').replace(/(?<=.)\/$/, ''));

const groups = computed(() =>
    theme.value.sidebar.map((group) => ({
        label: group.text,
        items: group.items.map((item) => ({ label: item.text, href: withBase(item.link).replace(/(?<=.)\/$/, '') })),
    })),
);

const flatPages = computed(() => groups.value.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label }))));
const position = computed(() => flatPages.value.findIndex((item) => item.href === currentPath.value));
const previous = computed(() => (position.value > 0 ? flatPages.value[position.value - 1] : null));
const next = computed(() => (position.value >= 0 && position.value < flatPages.value.length - 1 ? flatPages.value[position.value + 1] : null));

const breadcrumbs = computed(() => {
    const current = flatPages.value[position.value];

    return current ? [{ label: current.group }, { label: current.label }] : [];
});

const headings = computed(() => {
    const flatten = (entries) => entries.flatMap((entry) => [{ id: entry.slug, label: entry.title, level: entry.level }, ...flatten(entry.children ?? [])]);

    return flatten(page.value.headers ?? []);
});

const hero = computed(() => frontmatter.value.hero ?? {});
const heroActions = computed(() => (hero.value.actions ?? []).map((action) => ({ label: action.text, href: withBase(action.link), variant: action.theme === 'brand' ? 'cta' : 'secondary' })));
const heroImage = computed(() => (hero.value.image ? withBase(isDark.value ? hero.value.image.dark : hero.value.image.light) : null));

watch(() => route.path, () => {
    navigationOpen.value = false;
});
</script>

<template>
    <AppShell v-model:navigation-open="navigationOpen" class="bg-white text-cape-neutral-900 dark:bg-cape-neutral-950 dark:text-cape-neutral-100">
        <template #header>
            <div class="flex w-full items-center gap-4">
                <a :href="withBase('/')" class="flex shrink-0 items-center gap-2 font-semibold">
                    <img :src="logo" alt="" class="size-6" />
                    <span class="hidden sm:inline">{{ site.title }}</span>
                </a>
                <nav class="ml-4 hidden items-center gap-1 md:flex">
                    <Button v-for="item in theme.nav" :key="item.link" variant="ghost" size="sm" :href="withBase(item.link)">{{ item.text }}</Button>
                </nav>
                <div class="ml-auto flex items-center gap-2">
                    <DesignSwitch />
                    <OptionStrip v-model="isDark" :options="SCHEMES" variant="segmented" :marker="false" aria-label="Colour scheme" />
                    <DocSearch />
                </div>
            </div>
        </template>

        <template v-if="!isHome" #sidebar>
            <NavTree :groups="groups" :current="currentPath" size="sm" class="p-3" />
        </template>

        <HomePage
            v-if="isHome"
            class="px-6"
            :name="hero.name"
            :tagline="hero.text"
            :description="hero.tagline"
            :actions="heroActions"
            :features="frontmatter.features ?? []"
        >
            <template v-if="heroImage" #image><img :src="heroImage" :alt="hero.image.alt ?? ''" class="w-full max-w-xs" /></template>
        </HomePage>

        <div v-else class="mx-auto w-full px-6 py-8 lg:px-10" :class="isComponentPage ? 'max-w-5xl' : 'max-w-4xl'">
            <Breadcrumbs v-if="breadcrumbs.length" :items="breadcrumbs" class="mb-4" />
            <Prose as="article">
                <Content />
            </Prose>
            <PageLinks :previous="previous" :next="next" class="mt-12" />
        </div>

        <DocFrameworks v-if="isHome" class="px-6" />

        <template v-if="!isHome && !isComponentPage && headings.length" #aside>
            <TableOfContents :items="headings" :offset="88" class="p-4" />
        </template>

        <template #footer>
            <PageFooter>
                {{ theme.footer?.message }}
                <template #end>{{ theme.footer?.copyright }}</template>
            </PageFooter>
        </template>
    </AppShell>
</template>
