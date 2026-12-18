<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Tabs, provideIcons, useIcons } from '@cape-ui/cape-ui/vue';

const props = defineProps({
    codeOnly: { type: Boolean, default: false },
});

const outline = (d) => ({ box: '0 0 24 24', stroke: true, html: `<path stroke-linecap="round" stroke-linejoin="round" d="${d}" />` });

provideIcons({
    ...useIcons(),
    'doc-examples': outline('M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z'),
    'doc-code': outline('M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5'),
});

const CODE = { key: 'code', label: 'API', icon: 'doc-code' };

const TABS = props.codeOnly ? [CODE] : [{ key: 'examples', label: 'Examples', icon: 'doc-examples' }, CODE];

const first = TABS[0].key;
const active = ref(first);
const codePanel = ref(null);

async function revealHash() {
    const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;

    if (!target || !codePanel.value?.contains(target)) {
        return;
    }

    active.value = 'code';
    await nextTick();
    // VitePress measures the heading while its tab is still hidden and scrolls a frame later; this comes after it.
    requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView()));
}

function tabInUrl() {
    const requested = new URLSearchParams(window.location.search).get('tab');

    return TABS.some((tab) => tab.key === requested) ? requested : first;
}

onMounted(() => {
    active.value = tabInUrl();
    revealHash();
    window.addEventListener('hashchange', revealHash);

    watch(active, (tab) => {
        const url = new URL(window.location.href);

        if (tab === first) {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }

        window.history.replaceState(window.history.state, '', url);
    });
});

onBeforeUnmount(() => window.removeEventListener('hashchange', revealHash));
</script>

<template>
    <div class="doc-tabs">
        <div class="doc-tabs__strip" data-prose-reset>
            <Tabs v-model="active" :items="TABS" variant="tinted" />
        </div>
        <div v-show="active === 'examples'" class="doc-tabs__panel">
            <slot name="examples" />
        </div>
        <div v-show="active === 'code'" ref="codePanel" class="doc-tabs__panel">
            <slot name="code" />
        </div>
    </div>
</template>
