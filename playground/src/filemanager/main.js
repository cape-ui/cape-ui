import { createApp, h } from 'vue';
import { FileManager, cape } from '@cape-ui/cape-ui/vue';
import { ENDPOINTS, contentsOf, createMemoryBackend, tree } from './backend.js';
import '../style.css';

const backend = createMemoryBackend();

window.backendRequests = backend.requests;

const props = {
    pageUrl: '/filemanager.html',
    endpoints: ENDPOINTS,
    initial: { contents: contentsOf(null), volumes: tree(), fileId: null, preview: false },
};

const embedded = new URLSearchParams(window.location.search).has('embedded');

if (new URLSearchParams(window.location.search).get('dark') === '1') {
    document.documentElement.classList.add('dark');
}

const page = () => h('main', { class: 'mx-auto max-w-5xl space-y-4 p-8' }, [
    h('h1', { class: 'text-xl font-semibold' }, 'Project Harbour Lights'),
    h('input', { id: 'outside-field', class: 'h-9 w-72 rounded-xl border border-gray-200 bg-white px-2.5 text-sm', placeholder: 'A field of the page around it' }),
    h('div', { id: 'embedded-frame', class: 'h-[640px] overflow-hidden rounded-xl ring-1 ring-gray-200' }, [h(FileManager, { ...props, embedded: true })]),
]);

createApp({ render: () => (embedded ? page() : h(FileManager, props)) })
    .use(cape, { http: backend })
    .mount('#app');
