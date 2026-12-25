<script setup>
import { computed, ref, watch } from 'vue';
import {
    AppShell,
    Breadcrumbs,
    CodeBlock,
    NavTree,
    PageFooter,
    PageLinks,
    Prose,
    Switch,
    TableOfContents,
    ThemeSwitch,
    ThemeToggle,
} from '@cape-ui/cape-ui/vue';
import HomePage from '../../../src/blocks/vue/home/HomePage.vue';

const groups = [
    {
        label: 'Getting started',
        items: [
            { label: 'Overview', href: '?page=overview' },
            { label: 'Installation', href: '?page=installation' },
            { label: 'First forecast', href: '?page=first-forecast', badge: 'New' },
        ],
    },
    {
        label: 'Guides',
        items: [
            { label: 'Harbours', href: '?page=harbours' },
            { label: 'Spring and neap tides', href: '?page=spring-neap' },
            { label: 'Offline tables', href: '?page=offline' },
        ],
    },
    {
        label: 'Reference',
        items: [
            { label: 'Options', href: '?page=options' },
            { label: 'Errors', href: '?page=errors' },
        ],
    },
];

const sections = [
    { id: 'requirements', label: 'Requirements', level: 2 },
    { id: 'install', label: 'Install the package', level: 2 },
    { id: 'install-check', label: 'Check the installation', level: 3 },
    { id: 'configure', label: 'Configure a harbour', level: 2 },
    { id: 'options', label: 'Options', level: 2 },
    { id: 'next-steps', label: 'Next steps', level: 2 },
];

const installCode = 'npm install tidewatch';
const configCode = `import { createForecast } from 'tidewatch';

const forecast = createForecast({ harbour: 'northquay', datum: 'chart', units: 'metres', interval: 10, smoothing: 'harmonic', fallback: 'nearest-station' });

console.log(forecast.next('high'));`;

const pages = groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));

const current = ref(new URLSearchParams(window.location.search).get('page') === 'home' ? 'home' : '?page=installation');
const navigationOpen = ref(false);
const scheme = ref('light');
const dark = computed({
    get: () => scheme.value === 'dark',
    set: (on) => { scheme.value = on ? 'dark' : 'light'; },
});
const collapsible = ref(false);
const navigated = ref('');

const page = computed(() => pages.find((entry) => entry.href === current.value) ?? null);
const position = computed(() => pages.findIndex((entry) => entry.href === current.value));
const trail = computed(() => [
    { label: 'Tidewatch', href: '?page=home' },
    { label: page.value?.group ?? '' },
    { label: page.value?.label ?? '' },
]);

function open(item, event) {
    event.preventDefault();
    current.value = item.href === '?page=home' ? 'home' : item.href;
    navigated.value = item.label;
    navigationOpen.value = false;
    window.scrollTo(0, 0);
}

watch(dark, (on) => document.documentElement.classList.toggle('dark', on));
</script>

<template>
    <AppShell v-model:navigation-open="navigationOpen">
        <template #header>
            <div class="flex items-center gap-3">
                <a href="?page=home" class="text-base font-semibold text-cape-neutral-950 dark:text-white" @click="open({ label: 'Tidewatch', href: '?page=home' }, $event)">Tidewatch</a>
                <span class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">v2.4</span>
                <div class="ml-auto flex items-center gap-3">
                    <label class="hidden items-center gap-2 text-sm text-cape-neutral-600 sm:flex dark:text-cape-neutral-300">
                        <Switch v-model="collapsible" />
                        Folding groups
                    </label>
                    <ThemeToggle v-model="dark" />
                </div>
            </div>
        </template>

        <template #sidebar>
            <NavTree :groups="groups" :current="current" :collapsible="collapsible" @navigate="open" />
        </template>

        <HomePage
            v-if="current === 'home'"
            name="Tidewatch"
            tagline="Tide tables for small harbours"
            description="An invented library that turns harmonic constants into a forecast you can print and pin to the harbour office door."
            :actions="[
                { label: 'Get started', href: '?page=installation', variant: 'cta' },
                { label: 'Read the guides', href: '?page=harbours', variant: 'secondary' },
            ]"
            :features="[
                { title: 'Works offline', details: 'Tables are computed on the device; no station has to answer.' },
                { title: 'Every datum', details: 'Chart datum, mean sea level or the mark on your own quay wall.' },
                { title: 'Printable', details: 'A month of tides on one sheet, sized for a noticeboard.' },
            ]"
        >
            <template #image>
                <div class="flex h-48 w-48 items-center justify-center rounded-full bg-cape-primary-500/10 text-5xl font-bold text-cape-primary-600 dark:bg-cape-primary-500/15 dark:text-cape-primary-300">≈</div>
            </template>
        </HomePage>

        <article v-else class="mx-auto flex w-full max-w-3xl flex-col gap-6">
            <Breadcrumbs :items="trail" @navigate="open" />

            <Prose>
                <h1>{{ page.label }}</h1>
                <p>Tidewatch is an invented library that computes <strong>tide tables</strong> for small harbours. This page exists to exercise the layout components; none of it describes real software. See the <a href="#options">options</a> for everything <code>createForecast</code> accepts.</p>

                <h2 id="requirements">Requirements</h2>
                <ul>
                    <li>A runtime with ES modules.</li>
                    <li>The harmonic constants of your harbour, or one of the bundled stations:
                        <ul>
                            <li>Northquay</li>
                            <li>Saltmarsh Bar</li>
                        </ul>
                    </li>
                </ul>

                <h2 id="install">Install the package</h2>
                <p>Add the package to your project.</p>
                <CodeBlock :code="installCode" />

                <h3 id="install-check">Check the installation</h3>
                <ol>
                    <li>Run the bundled check.</li>
                    <li>Compare its output with the table on the quay.</li>
                </ol>
                <pre><code>npx tidewatch check --harbour northquay</code></pre>
                <blockquote>A forecast is only as good as its constants. Measure for a full lunar month before trusting it.</blockquote>

                <h2 id="configure">Configure a harbour</h2>
                <p>A forecast is created once and asked as often as needed.</p>
                <CodeBlock :code="configCode" language="js" filename="forecast.js" />

                <div data-prose-reset class="rounded-xl p-4 ring-1 ring-cape-neutral-200 dark:ring-white/10">
                    <a id="reset-link" href="#configure" class="text-sm text-cape-neutral-700 dark:text-cape-neutral-200">A link inside a reset area keeps its own look.</a>
                </div>

                <hr />

                <h2 id="options">Options</h2>
                <table>
                    <thead>
                        <tr><th>Option</th><th>Type</th><th>Meaning</th></tr>
                    </thead>
                    <tbody>
                        <tr><td><code>harbour</code></td><td>string</td><td>The station the constants are read from.</td></tr>
                        <tr><td><code>datum</code></td><td>string</td><td>The level heights are measured from.</td></tr>
                        <tr><td><code>interval</code></td><td>number</td><td>Minutes between two rows of the table.</td></tr>
                    </tbody>
                </table>
                <p v-for="line in 14" :key="line">Filler paragraph {{ line }}: the tide does not wait, and neither does a page that needs to be long enough to scroll.</p>

                <h2 id="next-steps">Next steps</h2>
                <h4>Where to go from here</h4>
                <p>Print your first table, or read how spring and neap tides change the range.</p>
                <p v-for="line in 16" :key="line">Closing paragraph {{ line }}: more words so the last section can reach the top of the window.</p>
            </Prose>

            <PageLinks :previous="pages[position - 1] ?? null" :next="pages[position + 1] ?? null" @navigate="open" />
        </article>

        <template v-if="current !== 'home'" #aside>
            <TableOfContents :items="sections" />
        </template>

        <template #footer>
            <PageFooter>
                Tidewatch is invented for this playground.
                <template #end>
                    <span id="navigated">{{ navigated }}</span>
                    <span id="scheme">{{ scheme }}</span>
                    <ThemeSwitch v-model="scheme" size="sm" />
                </template>
            </PageFooter>
        </template>
    </AppShell>
</template>
