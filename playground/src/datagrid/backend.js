const CUSTOMERS = ['Atoll GmbH', 'Lagoon Ltd', 'Tide & Co', 'Coral Works', 'Kelp Supply', 'Mangrove AG', 'Shoal Partners'];
const STATUSES = ['open', 'paid', 'void'];

const invoices = Array.from({ length: 87 }, (_, index) => ({
    id: index + 1,
    number: `INV-${1000 + index}`,
    customer: CUSTOMERS[index % CUSTOMERS.length],
    status: STATUSES[index % STATUSES.length],
    total: 90 + ((index * 137) % 1900),
    created_at: `2026-${String(1 + (index % 12)).padStart(2, '0')}-${String(1 + (index % 28)).padStart(2, '0')}`,
    notes: index % 5 === 0 ? 'Net 30' : '',
}));

let profiles = [];

function listInvoices(params) {
    const q = String(params.q ?? '').toLowerCase();
    const perPage = Number(params.perPage ?? 10);
    const page = Number(params.page ?? 1);
    const direction = params.dir === 'asc' ? 1 : -1;
    const sort = ['number', 'customer', 'total', 'created_at'].includes(params.sort) ? params.sort : 'number';

    const matching = invoices
        .filter((invoice) => !q || `${invoice.number} ${invoice.customer}`.toLowerCase().includes(q))
        .filter((invoice) => !params.status || invoice.status === params.status)
        .filter((invoice) => !params.created_from || invoice.created_at >= params.created_from)
        .filter((invoice) => !params.created_until || invoice.created_at <= params.created_until)
        .filter((invoice) => !params.scope || params.scope === 'all' || invoice.status === params.scope)
        .sort((a, b) => (a[sort] > b[sort] ? 1 : a[sort] < b[sort] ? -1 : 0) * direction);

    const from = (page - 1) * perPage;
    const rows = matching.slice(from, from + perPage);

    return {
        rows,
        meta: {
            paginated: true,
            total: matching.length,
            page,
            perPage,
            lastPage: Math.max(1, Math.ceil(matching.length / perPage)),
            from: rows.length ? from + 1 : 0,
            to: from + rows.length,
        },
    };
}

function writeProfile(url, method, body) {
    const ref = url.split('/').pop();

    if (method === 'POST') {
        const profile = { ref: `view-${profiles.length + 1}`, name: body.name, is_default: false, payload: body.payload };
        profiles = [...profiles, profile];

        return { profiles, profile };
    }

    if (method === 'DELETE') {
        profiles = profiles.filter((profile) => profile.ref !== ref);

        return { profiles };
    }

    profiles = profiles.map((profile) => (profile.ref === ref ? { ...profile, ...body } : profile));

    return { profiles, profile: profiles.find((profile) => profile.ref === ref) };
}

/**
 * A backend written for this page alone: it answers the datagrid's contract from memory, the
 * way any server of the application's choosing would.
 */
export function createMemoryBackend() {
    const requests = [];

    return {
        requests,
        async get(url, { params = {} } = {}) {
            requests.push({ method: 'GET', url, params: { ...params } });

            return { data: { data: listInvoices(params) } };
        },
        async send(url, method, body = {}) {
            requests.push({ method, url, body });

            return { data: { data: writeProfile(url, method, body) } };
        },
    };
}
