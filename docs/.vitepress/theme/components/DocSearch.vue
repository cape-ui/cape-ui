<script setup>
import { useRouter, withBase } from 'vitepress';
import { GlobalSearch, provideHttpClient, provideNavigator, provideTranslator } from '@cape-ui/cape-ui/vue';
import { data as pages } from '../search.data';

const router = useRouter();

const AREAS = ['Components', 'Guide'];
const LIMIT = 8;

const WORDS = {
    'Search modules and records': 'Search components and guides',
    'Type to search modules and records.': 'Type to search components and guides.',
};

function rank(page, term) {
    const title = page.title.toLowerCase();

    if (title.startsWith(term)) {
        return 0;
    }

    if (title.includes(term)) {
        return 1;
    }

    if (page.headings.some((heading) => heading.toLowerCase().includes(term))) {
        return 2;
    }

    return page.description.toLowerCase().includes(term) ? 3 : null;
}

function find(term) {
    const ranked = pages
        .map((page) => ({ page, rank: rank(page, term) }))
        .filter((entry) => entry.rank !== null)
        .sort((a, b) => a.rank - b.rank || a.page.title.localeCompare(b.page.title));

    return AREAS.map((area) => ({
        key: area.toLowerCase(),
        label: area,
        hits: ranked
            .filter((entry) => entry.page.area === area)
            .slice(0, LIMIT)
            .map(({ page }) => ({
                title: page.title,
                url: withBase(page.url),
                subtitle: page.headings.find((heading) => heading.toLowerCase().includes(term)) ?? page.description,
            })),
    })).filter((group) => group.hits.length > 0);
}

provideHttpClient({
    async get(url, { params } = {}) {
        const term = (params?.q ?? '').trim().toLowerCase();

        return { data: { data: term === '' ? { groups: [], tips: [{ example: 'combobox', description: 'A component by its name' }] } : { groups: find(term) } } };
    },
    async send() {
        return { data: null };
    },
});

provideNavigator((url) => router.go(url));

provideTranslator({
    t: (key, replace = {}) => Object.entries(replace).reduce((line, [token, value]) => line.replaceAll(`:${token}`, String(value)), WORDS[key] ?? key),
    locale: 'en',
});
</script>

<template>
    <div class="w-9 sm:w-56">
        <GlobalSearch search-url="/search" recent-key="cape-ui.docs.search.recent" />
    </div>
</template>
