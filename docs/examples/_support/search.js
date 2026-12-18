const stroke = (html) => ({ box: '0 0 24 24', stroke: true, html });

const ICONS = {
    parcel: stroke('<path stroke-linecap="round" stroke-linejoin="round" d="M4 8l8-4 8 4v8l-8 4-8-4V8Zm0 0l8 4m0 0l8-4m-8 4v8" />'),
    person: stroke('<path stroke-linecap="round" stroke-linejoin="round" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />'),
    tag: stroke('<path stroke-linecap="round" stroke-linejoin="round" d="M4 4h7l9 9-7 7-9-9V4Zm4.5 4.5h.01" />'),
};

const SOURCES = [
    {
        key: 'orders',
        label: 'Orders',
        icon: 'parcel',
        records: [
            ['SO-4102', 'Estuary Coffee Roasters · shipped'],
            ['SO-4117', 'Kupferhain Tools · packed'],
            ['SO-4131', 'Bluebird Cycles · open'],
            ['SO-4140', 'Marlowe Ceramics · returned'],
        ],
    },
    {
        key: 'customers',
        label: 'Customers',
        icon: 'person',
        records: [
            ['Bluebird Cycles', 'Utrecht · 14 orders'],
            ['Estuary Coffee Roasters', 'Porto · 31 orders'],
            ['Marlowe Ceramics', 'Bristol · 8 orders'],
            ['Kupferhain Tools', 'Leipzig · 22 orders'],
        ],
    },
    {
        key: 'products',
        label: 'Products',
        icon: 'tag',
        records: [
            ['Ceramic pour-over set', 'SKU CP-210 · 46 in stock'],
            ['Copper bench vise', 'SKU KV-018 · 5 in stock'],
            ['Cycle repair stand', 'SKU BR-774 · sold out'],
        ],
    },
];

const TIPS = [
    { example: 'SO-41', description: 'An order by the start of its number' },
    { example: 'cycle', description: 'Anything about bicycles, in every group' },
];

function find(term) {
    const needle = term.toLowerCase();

    return SOURCES
        .map((source) => ({
            key: source.key,
            label: source.label,
            hits: source.records
                .filter(([title, subtitle]) => `${title} ${subtitle}`.toLowerCase().includes(needle))
                .map(([title, subtitle]) => ({ title, subtitle, url: `/${source.key}/${encodeURIComponent(title.toLowerCase())}`, icon: source.icon })),
        }))
        .filter((group) => group.hits.length > 0);
}

/**
 * A request client that answers the search contract from memory: groups of hits for a term,
 * tips and the recent hits for an empty one, and it keeps the hits posted to it as recent.
 *
 * @param {{ delay?: number }} [options]
 */
export function createSearchClient({ delay = 300 } = {}) {
    let recent = [];

    return {
        get(url, { params = {}, signal } = {}) {
            return new Promise((resolve, reject) => {
                const timer = setTimeout(() => {
                    const data = params.q ? { groups: find(params.q), icons: ICONS } : { groups: [], recent, tips: TIPS, icons: ICONS };

                    resolve({ data: { data } });
                }, delay);

                signal?.addEventListener('abort', () => {
                    clearTimeout(timer);
                    reject(new DOMException('Aborted', 'AbortError'));
                });
            });
        },
        async send(url, method, hit) {
            recent = [hit, ...recent.filter((entry) => entry.url !== hit.url)].slice(0, 8);

            return { data: null };
        },
    };
}
