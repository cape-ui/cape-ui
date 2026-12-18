import { createViewsClient } from './views.js';

const CUSTOMERS = [
    ['Fennel & Rye Bakery', 'Aarhus'],
    ['Kupferhain Tools', 'Leipzig'],
    ['Bluebird Cycles', 'Utrecht'],
    ['Marlowe Ceramics', 'Bristol'],
    ['Quillon Optics', 'Graz'],
    ['Tamarind Home', 'Lyon'],
    ['Estuary Coffee Roasters', 'Porto'],
    ['Halden Outdoor', 'Bergen'],
    ['Pippin Toys', 'Ghent'],
    ['Nordlicht Papeterie', 'Kiel'],
];

const STATUSES = ['open', 'packed', 'shipped', 'open', 'shipped', 'returned', 'packed', 'shipped'];
const CARRIERS = ['Kestrel Parcel', 'Northway Freight', 'Tidewater Express'];
const SORTABLE = ['number', 'customer', 'total', 'placed_at'];

function seed() {
    return Array.from({ length: 64 }, (_, index) => ({
        id: index + 1,
        number: `SO-${4100 + index}`,
        customer: CUSTOMERS[(index * 3) % CUSTOMERS.length][0],
        city: CUSTOMERS[(index * 3) % CUSTOMERS.length][1],
        status: STATUSES[index % STATUSES.length],
        carrier: CARRIERS[index % CARRIERS.length],
        items: 1 + ((index * 5) % 9),
        total: 48 + ((index * 173) % 1460),
        placed_at: `2026-${String(9 + (index % 3)).padStart(2, '0')}-${String(1 + ((index * 7) % 28)).padStart(2, '0')}`,
    }));
}

function list(orders, params) {
    const q = String(params.q ?? '').trim().toLowerCase();
    const perPage = Number(params.perPage) || 5;
    const sort = SORTABLE.includes(params.sort) ? params.sort : 'number';
    const direction = params.dir === 'asc' ? 1 : -1;

    const matching = orders
        .filter((order) => !q || `${order.number} ${order.customer} ${order.city}`.toLowerCase().includes(q))
        .filter((order) => !params.status || order.status === params.status)
        .filter((order) => !params.carrier || order.carrier === params.carrier)
        .filter((order) => !Number(params.minTotal) || order.total >= Number(params.minTotal))
        .sort((a, b) => (a[sort] > b[sort] ? 1 : a[sort] < b[sort] ? -1 : 0) * direction);

    const lastPage = Math.max(1, Math.ceil(matching.length / perPage));
    const page = Math.min(Math.max(1, Number(params.page) || 1), lastPage);
    const from = (page - 1) * perPage;
    const rows = matching.slice(from, from + perPage);

    return {
        rows,
        meta: { paginated: true, total: matching.length, page, perPage, lastPage, from: rows.length ? from + 1 : 0, to: from + rows.length },
    };
}

/**
 * A request client that answers the datagrid contract from memory: rows at any GET address,
 * saved views at any other write, and a bulk status change at an address ending in `/bulk`.
 * It stands in for the server an application would have.
 *
 * @param {{ delay?: number, profiles?: Array<object> }} [options]
 */
export function createOrdersClient({ delay = 450, profiles = [] } = {}) {
    const orders = seed();
    const views = createViewsClient({ delay, profiles });

    const answer = (data) => new Promise((resolve) => setTimeout(() => resolve({ data: { data } }), delay));

    function bulk(body) {
        const matching = body.scope === 'matching' ? list(orders, { ...body.filter, perPage: orders.length }).rows : [];
        const chosen = (order) => (body.scope === 'matching'
            ? matching.includes(order) && !body.excludedIds.includes(order.id)
            : body.ids.includes(order.id));
        const changed = orders.filter(chosen);

        changed.forEach((order) => (order.status = body.status));

        return { changed: changed.length };
    }

    return {
        get: (url, { params = {} } = {}) => answer(list(orders, params)),
        send: (url, method, body = {}) => (url.endsWith('/bulk') ? answer(bulk(body)) : views.send(url, method, body)),
    };
}

export const ORDER_STATUSES = { open: 'Open', packed: 'Packed', shipped: 'Shipped', returned: 'Returned' };

export const ORDER_STATUS_VARIANTS = { open: 'warning', packed: 'info', shipped: 'success', returned: 'danger' };

export const ORDER_CARRIERS = Object.fromEntries(CARRIERS.map((carrier) => [carrier, carrier]));
