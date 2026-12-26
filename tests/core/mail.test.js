import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { asFile, built, EXAMPLES_FILE, mailExamples, mailTemplates, TEMPLATES_FILE } from '../../scripts/mail.mjs';
import * as mail from '../../src/mail/index.js';

test('the generated files match the templates, the theme and the examples; `npm run mail` writes them', () => {
    const templates = mailTemplates();

    assert.equal(readFileSync(TEMPLATES_FILE, 'utf8'), asFile(templates));
    assert.equal(readFileSync(EXAMPLES_FILE, 'utf8'), asFile(mailExamples(templates)));
});

test('text is escaped in every example, however deep it stands', () => {
    for (const { name, html } of JSON.parse(readFileSync(EXAMPLES_FILE, 'utf8'))) {
        assert.doesNotMatch(html, /<script|&amp;(lt|gt|quot|amp|#039);/, name);
    }
});

test('no template keeps a placeholder of the generator', () => {
    for (const [name, template] of Object.entries(mailTemplates())) {
        assert.doesNotMatch(template, /\[\[|\(variant\)|oklch|\n/, name);
    }
});

test('every colour in use has a counterpart for the dark mode', () => {
    const templates = mailTemplates();

    for (const template of Object.values(templates)) {
        for (const [, names] of template.matchAll(/class="([^"]+)" style="[^"]*color:/g)) {
            for (const name of names.split(' ').filter((part) => part !== 'cape-code')) {
                assert.ok(templates.document.includes(`.${name}{`), name);
            }
        }
    }
});

test('parts left out leave no gap behind', () => {
    const parts = [null, undefined, '', mail.codeBlock({ lines: [] }), mail.compactList({ rows: [] })];

    assert.equal(String(mail.card({ title: 'prices.csv', content: parts })), String(mail.card({ title: 'prices.csv' })));
});

test('an object that only looks like finished HTML counts as text', () => {
    const html = String(mail.text({ text: { text: '', html: '<b>bold</b>', toString: () => '<b>bold</b>' } }));

    assert.match(html, /&lt;b&gt;bold&lt;\/b&gt;/);
});

test('an unknown variant is named', () => {
    assert.throws(() => mail.badge({ label: 'New', variant: 'pink' }), /Unknown mail variant "pink"/);
});

test('a mail with twenty cards and a long list stays below the size Gmail cuts off at', () => {
    const card = { block: 'card', title: 'ImportFailed', badge: { block: 'badge', label: '24 times' }, content: ["The table 'orders' is missing. ".repeat(6), { block: 'codeBlock', lines: Array(5).fill('app/Services/Orders/Import/Reader:101') }], footer: 'daily · 03:00' };
    const rows = Array(100).fill({ count: 12, name: 'App/Exceptions/ImportFailed', detail: 'Failed job' });
    const document = built(mail, { block: 'document', title: 'Report', content: [...Array(20).fill(card), { block: 'card', content: [{ block: 'compactList', rows }] }] });

    assert.ok(Buffer.byteLength(String(document)) < 80_000);
});

test('blocks are drawn smaller in a compact mail and in a group, and as ever outside', () => {
    const badge = mail.badge({ label: 'Failed', variant: 'danger' });
    const code = mail.codeBlock({ lines: ['imports/prices.js:88'] });
    const entry = String(mail.listEntry({ title: 'prices.csv', badge, content: [code] }));
    const small = String(mail.document({ title: 'Report', compact: true, content: [code] }));

    assert.ok(!entry.includes(String(badge)) && !entry.includes(String(code)) && !small.includes(String(code)));
    assert.ok(String(mail.card({ title: 'prices.csv', badge, content: [code] })).includes(String(code)));
    assert.ok(String(mail.document({ title: 'Report', content: [code] })).includes(String(code)));
});

test('a compact mail with twenty entries and a long list stays below the size Gmail cuts off at', () => {
    const entry = { block: 'listEntry', title: 'ImportFailed', badge: { block: 'badge', label: 'ERROR', variant: 'danger' }, detail: 'last seen 03:00', count: '×24', content: ["The table 'orders' is missing. ".repeat(6), { block: 'codeBlock', lines: Array(5).fill('app/Services/Orders/Import/Reader:101') }] };
    const rows = Array(100).fill({ count: '×12', name: 'App/Exceptions/ImportFailed', detail: 'Failed job' });
    const document = built(mail, { block: 'document', title: 'Report', compact: true, content: [{ block: 'listGroup', title: 'DAILY', content: Array(20).fill(entry) }, { block: 'listGroup', title: 'MORE', content: [{ block: 'compactList', rows }] }] });

    assert.ok(Buffer.byteLength(String(document)) < 95_000);
});
