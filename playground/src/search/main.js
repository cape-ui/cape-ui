import { createApp, h } from 'vue';
import { GlobalSearch, cape } from '@cape-ui/cape-ui/vue';
import '../style.css';

const RECORDS = {
    invoices: { label: 'Invoices', hits: ['INV-1042 Atoll GmbH', 'INV-1043 Lagoon Ltd', 'INV-1044 Tide & Co'] },
    customers: { label: 'Customers', hits: ['Atoll GmbH', 'Lagoon Ltd', 'Coral Works'] },
};

const DOCUMENT_ICON = {
    box: '0 0 24 24',
    stroke: true,
    html: '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />',
};

const requests = [];
const visited = [];

function find(term) {
    const groups = Object.entries(RECORDS)
        .map(([key, source]) => ({
            key,
            label: source.label,
            hits: source.hits
                .filter((title) => title.toLowerCase().includes(term.toLowerCase()))
                .map((title) => ({ title, url: `/${key}/${encodeURIComponent(title)}`, subtitle: source.label, icon: 'document' })),
        }))
        .filter((group) => group.hits.length > 0);

    return { groups, icons: { document: DOCUMENT_ICON } };
}

const backend = {
    async get(url, { params = {} } = {}) {
        requests.push({ method: 'GET', url, params });

        return { data: { data: params.q ? find(params.q) : { groups: [], recent: [], tips: [{ example: 'INV-1042', description: 'An invoice by its number' }] } } };
    },
    async send(url, method, body) {
        requests.push({ method, url, body });

        return { data: null };
    },
};

window.backendRequests = requests;
window.visited = visited;

// `?shortcut=off` and `?shortcut=j` let the suite reach the other settings.
const SHORTCUTS = { off: false, j: 'j' };

createApp({ render: () => h('main', { class: 'mx-auto max-w-md p-6' }, [h(GlobalSearch, { searchUrl: '/search', recentUrl: '/search/recent', shortcut: SHORTCUTS[new URLSearchParams(window.location.search).get('shortcut')] ?? 'k' })]) })
    .use(cape, { http: backend, navigate: (url) => visited.push(url) })
    .mount('#app');
