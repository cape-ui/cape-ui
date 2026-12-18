import type { Theme } from 'vitepress';
import './layers.css';
import { cape, CodeBlock } from '@cape-ui/cape-ui/vue';
import ComponentIndex from './components/ComponentIndex.vue';
import DocApi from './components/DocApi.vue';
import DocCodeTabs from './components/DocCodeTabs.vue';
import DocExample from './components/DocExample.vue';
import DocFor from './components/DocFor.vue';
import DocGuide from './components/DocGuide.vue';
import DocLooks from './components/DocLooks.vue';
import DocName from './components/DocName.vue';
import DocTabs from './components/DocTabs.vue';
import Named from './components/Named.vue';
import Layout from './Layout.vue';
import './style.css';

export default {
    Layout,
    enhanceApp({ app }) {
        app.use(cape);
        app.component('DocExample', DocExample);
        app.component('DocCodeTabs', DocCodeTabs);
        app.component('DocLooks', DocLooks);
        app.component('DocTabs', DocTabs);
        app.component('DocApi', DocApi);
        app.component('DocFor', DocFor);
        app.component('DocName', DocName);
        app.component('DocGuide', DocGuide);
        app.component('Named', Named);
        app.component('CodeBlock', CodeBlock);
        app.component('ComponentIndex', ComponentIndex);
    },
} satisfies Theme;
