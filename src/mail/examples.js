/**
 * What every language has to turn into the same HTML. `block` names the block, the other keys are its parameters;
 * the list with the resulting HTML is `examples.json`.
 */
const HOSTILE = `<script>alert("x")</script> & 'more'`;

const badge = { block: 'badge', label: '3 attempts', variant: 'danger' };
const codeBlock = { block: 'codeBlock', lines: ['app/Imports/PriceImport:88', 'app/Jobs/ImportFile:41', 'app/Console/Import:<27>'] };
const image = { block: 'image', src: 'cid:failed-per-hour', alt: 'Failed files per hour', width: 252 };
const statTile = { block: 'statTile', value: 2, label: 'Failed', note: 'Both from Northwind', variant: 'danger', image };
const compactList = {
    block: 'compactList',
    rows: [
        { count: 0, name: 'stock.csv', detail: 'Northwind' },
        { count: '1,204', name: HOSTILE, detail: HOSTILE },
        { count: 7, name: { block: 'html', value: '<i>orders.csv</i>' } },
    ],
};

const listGroup = {
    block: 'listGroup',
    title: HOSTILE,
    detail: HOSTILE,
    note: HOSTILE,
    content: [
        { block: 'listEntry', title: 'prices.csv', badge, detail: 'last seen 05:41', count: '×24', content: ['Column "price" is missing', codeBlock] },
        { block: 'listEntry', title: HOSTILE, badge: { block: 'badge', label: HOSTILE }, detail: HOSTILE, count: HOSTILE, content: [HOSTILE, null] },
        'Nothing else failed.',
    ],
};

export const EXAMPLES = {
    header: { block: 'header', title: 'Import report', subtitle: '12 May, 07:00 to 13 May, 07:00' },
    'header without a subtitle': { block: 'header', title: HOSTILE },
    heading: { block: 'heading', text: HOSTILE },
    text: { block: 'text', text: HOSTILE },
    'ready-made HTML': { block: 'text', text: { block: 'html', value: 'See <a href="https://example.test">the log</a>' } },
    image: { ...image, src: `https://example.test/?a=1&b="2"`, alt: HOSTILE },
    ...Object.fromEntries(['neutral', 'info', 'success', 'warning', 'danger'].flatMap((variant) => [
        [`badge ${variant}`, { block: 'badge', label: HOSTILE, variant }],
        [`tile ${variant}`, { block: 'statTile', value: 48, label: 'Files', variant }],
    ])),
    'tile with note and picture': statTile,
    'code block': codeBlock,
    'code block with one line': { block: 'codeBlock', lines: [HOSTILE] },
    'code block without lines': { block: 'codeBlock', lines: [] },
    'compact list': compactList,
    'compact list without rows': { block: 'compactList', rows: [] },
    columns: { block: 'columns', left: { block: 'statTile', value: 48, label: 'Files' }, right: HOSTILE },
    card: { block: 'card', title: 'prices.csv', badge, content: ['Column "price" is missing', codeBlock], footer: 'Northwind · 03:00' },
    'card with a title only': { block: 'card', title: HOSTILE },
    'card with a badge only': { block: 'card', badge },
    'card with content only': { block: 'card', content: [null, '', { block: 'codeBlock', lines: [] }, compactList] },
    'empty card': { block: 'card' },
    document: {
        block: 'document',
        title: HOSTILE,
        preheader: HOSTILE,
        lang: 'de',
        content: [
            { block: 'header', title: 'Import report', subtitle: '12 May' },
            { block: 'columns', left: statTile, right: { block: 'statTile', value: 48, label: 'Files' } },
            { block: 'heading', text: 'Failed' },
            { block: 'card', title: 'prices.csv', badge, content: [HOSTILE, codeBlock], footer: 'Northwind' },
            'Nothing else failed.',
        ],
        footer: HOSTILE,
    },
    'stat list': {
        block: 'statList',
        rows: [
            { value: 53, label: 'FAILED', note: '9 types', variant: 'danger' },
            { value: '1,204', label: HOSTILE, note: HOSTILE, variant: 'warning' },
            { value: 48, label: 'DONE', variant: 'success' },
            { value: 3, label: 'NEW', note: 'today', variant: 'info' },
            { value: 0, label: 'SKIPPED' },
            { value: 0, label: HOSTILE, note: HOSTILE, variant: 'neutral' },
        ],
    },
    'stat list without rows': { block: 'statList', rows: [] },
    'list group': listGroup,
    'list group around a list': { block: 'listGroup', title: 'Further files', content: [{ ...compactList, rows: [...compactList.rows, { count: '×2', name: 'returns.csv', detail: 'Northwind' }] }] },
    'list group without content': { block: 'listGroup', title: 'Further files', content: [null, { block: 'compactList', rows: [] }] },
    'list entry with a title only': { block: 'listEntry', title: HOSTILE },
    'list entry counting nothing': { block: 'listEntry', title: 'prices.csv', count: 0 },
    'compact document': {
        block: 'document',
        title: 'Import report',
        compact: true,
        content: [
            { block: 'header', title: 'Import report', subtitle: HOSTILE },
            { block: 'statList', rows: [{ value: 2, label: 'FAILED', variant: 'danger' }] },
            { ...image, width: 560 },
            listGroup,
            { block: 'card', title: 'A card keeps its look', badge, content: [codeBlock] },
            'Nothing else failed.',
        ],
        footer: HOSTILE,
    },
    'document without content': { block: 'document', title: 'Import report', content: [] },
};
