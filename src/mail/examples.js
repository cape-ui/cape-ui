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
    'document without content': { block: 'document', title: 'Import report', content: [] },
};
