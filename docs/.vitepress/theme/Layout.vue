<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { Content, useData, useRoute, withBase } from 'vitepress';
import { AppShell, Breadcrumbs, Button, IconButton, NavTree, PageFooter, OptionStrip, PageLinks, Prose, TableOfContents } from '@cape-ui/cape-ui/vue';
import BrandArtwork from './brand/BrandArtwork.vue';
import DesignSwitch from './components/DesignSwitch.vue';
import DocFrameworks from './components/DocFrameworks.vue';
import DocHome from './components/DocHome.vue';
import DocNotFound from './components/DocNotFound.vue';
import DocReport from './components/DocReport.vue';
import DocSearch from './components/DocSearch.vue';
import IconGitHub from './components/IconGitHub.vue';

const { site, theme, frontmatter, page, isDark } = useData();

const SCHEMES = [{ value: false, label: 'Light' }, { value: true, label: 'Dark' }];
const route = useRoute();

const navigationOpen = ref(false);
const mounted = ref(false);

// The pages are built without knowing the scheme, so the switch may only show it once the page has taken over.
const darkScheme = computed({
    get: () => mounted.value && isDark.value,
    set: (value) => {
        isDark.value = value;
    },
});

onMounted(() => {
    mounted.value = true;
});

const isExternal = (link) => link.startsWith('https://');

const isHome = computed(() => frontmatter.value.layout === 'home');
const isComponentPage = computed(() => Boolean(frontmatter.value.group));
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

watch(() => route.path, () => {
    navigationOpen.value = false;
});
</script>

<template>
    <AppShell v-model:navigation-open="navigationOpen" class="bg-white text-cape-neutral-900 dark:bg-cape-neutral-950 dark:text-cape-neutral-100">
        <template #header>
            <div class="flex w-full items-center gap-4 max-sm:gap-2">
                <a :href="withBase('/')" class="flex shrink-0 items-center gap-2 font-semibold">
                    <BrandArtwork name="cape" class="size-8" />
                    <span class="hidden font-brand text-lg font-bold tracking-tight sm:inline">{{ site.title }}</span>
                </a>
                <Button variant="secondary" size="xs" :href="withBase('/changelog')" class="tabular-nums max-xl:hidden">{{ `v${theme.version}` }}</Button>
                <nav class="ml-4 hidden items-center gap-1 lg:flex">
                    <Button v-for="item in theme.nav" :key="item.link" variant="ghost" size="sm" :href="withBase(item.link)">{{ item.text }}</Button>
                </nav>
                <div class="ml-auto flex items-center gap-2 max-sm:gap-1">
                    <DesignSwitch />
                    <OptionStrip v-model="darkScheme" :options="SCHEMES" variant="segmented" :marker="false" aria-label="Colour scheme" />
                    <DocSearch />
                    <IconButton label="GitHub" size="lg" :href="theme.repository"><IconGitHub /></IconButton>
                </div>
            </div>
        </template>

        <template v-if="!isHome" #sidebar>
            <NavTree :groups="groups" :current="currentPath" size="sm" class="p-3" />
        </template>

        <DocHome v-if="isHome" :name="hero.name" :tagline="hero.text" :actions="heroActions" :features="frontmatter.features" />

        <DocNotFound v-else-if="page.isNotFound" />

        <div v-else class="mx-auto w-full px-6 py-8 lg:px-10" :class="isComponentPage ? 'max-w-5xl' : 'max-w-4xl'">
            <Breadcrumbs v-if="breadcrumbs.length" :items="breadcrumbs" class="mb-4" />
            <Prose as="article">
                <Content />
            </Prose>
            <PageLinks :previous="previous" :next="next" class="mt-12" />
            <DocReport class="mt-6" />
        </div>

        <DocFrameworks v-if="isHome" class="px-6" />

        <template v-if="!isHome && !isComponentPage && headings.length" #aside>
            <TableOfContents :items="headings" :offset="88" class="p-4" />
        </template>

        <template #footer>
            <PageFooter>
                {{ `${site.title} ${theme.version}` }} · {{ theme.footer.copyright }}
                <template #end>
                    <a v-for="item in theme.footer.links" :key="item.link" :href="withBase(item.link)" :target="isExternal(item.link) ? '_blank' : null" :rel="isExternal(item.link) ? 'noopener' : null" class="transition-colors hover:text-cape-neutral-900 dark:hover:text-cape-neutral-100">{{ item.text }}</a>
                </template>
            </PageFooter>
        </template>
    </AppShell>
</template>
