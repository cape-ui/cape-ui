import Mustache from 'mustache';
import { VARIANTS } from './roles.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);

/** Finished HTML. Whatever is not wrapped in it counts as text and is escaped. */
class MailHtml {
    #html;
    #compact;

    constructor(html, compact = null) {
        this.#html = String(html);
        this.#compact = compact;
    }

    /** How the block looks inside a compact mail or a group, where it differs. */
    get compact() {
        return this.#compact ? this.#compact() : this;
    }

    toString() {
        return this.#html;
    }

    toJSON() {
        return this.#html;
    }
}

/** What a template prints: both keys are always set, or Mustache would look for the missing one further out. */
function slot(value) {
    if (value === null || value === undefined) {
        return null;
    }

    return value instanceof MailHtml ? { text: '', html: String(value) } : { text: String(value), html: '' };
}

/** A leading "×" stands back behind the number. */
function quantity(count) {
    const text = String(count ?? '');

    return text.startsWith('×') ? { sign: '×', count: text.slice(1) } : { sign: null, count: text };
}

function known(variant) {
    if (!VARIANTS.includes(variant)) {
        throw new Error(`Unknown mail variant "${variant}". Known are ${VARIANTS.join(', ')}.`);
    }

    return variant;
}

/** The blocks on a set of finished templates. */
export function createBlocks(templates) {
    const render = (name, view, compactName = null, compactView = view) =>
        new MailHtml(Mustache.render(templates[name], view, {}, { escape }), compactName && (() => render(compactName, compactView)));

    const block = (part, compact = false) => {
        if (part === null || part === undefined || part === '') {
            return '';
        }

        const html = part instanceof MailHtml ? part : text({ text: part });

        return String(compact ? html.compact : html);
    };

    const stack = (parts, compact = false) => {
        const rows = parts.map((part) => block(part, compact)).filter((html) => html !== '').map((html, index) => ({ html, first: index === 0 }));

        return { rows, filled: rows.length > 0 };
    };

    const html = (value) => new MailHtml(value);

    const text = ({ text }) => render('text', { text: slot(text) }, 'text-compact');

    const header = ({ title, subtitle = null }) => render('header', { title: slot(title), subtitle: slot(subtitle) }, 'header-compact');

    const heading = ({ text }) => render('heading', { text: slot(text) });

    const columns = ({ left, right }) => render('columns', { left: block(left), right: block(right) });

    const image = ({ src, alt, width }) => render('image', { src, alt, width });

    const badge = ({ label, variant = 'neutral' }) => render(`badge-${known(variant)}`, { label: slot(label) }, `badge-compact-${variant}`);

    const statTile = ({ value, label, note = null, variant = 'neutral', image = null }) =>
        render('stat-tile', stack([render(`stat-figure-${known(variant)}`, { value, label: slot(label), note: slot(note) }), image]));

    const card = ({ title = null, badge = null, content = [], footer = null }) =>
        render('card', stack([
            title === null && badge === null ? null : render('card-title', { title: slot(title), badge: slot(badge) }),
            ...content,
            footer === null ? null : render('card-footer', { footer: slot(footer) }),
        ]));

    const codeBlock = ({ lines }) => (lines.length === 0 ? html('') : render('code-block', { firstLine: lines[0], furtherLines: lines.slice(1) }, 'code-block-compact'));

    const compactList = ({ rows }) => {
        if (rows.length === 0) {
            return html('');
        }

        const view = rows.map(({ count, name, detail = null }) => ({ count, name: slot(name), detail: slot(detail) }));

        return render('compact-list', { rows: view }, 'compact-list-compact', { rows: view.map((row) => ({ ...row, ...quantity(row.count) })) });
    };

    const statList = ({ rows }) => {
        const drawn = rows.map(({ value, label, note = null, variant = 'neutral' }, index) => ({
            html: String(render(`stat-row-${known(variant)}`, { value, label: slot(label), note: slot(note), first: index === 0 })),
        }));

        return drawn.length === 0 ? html('') : render('stat-list', { rows: drawn });
    };

    const listEntry = ({ title, badge = null, detail = null, count = null, content = [] }) => {
        const titleRow = render('list-entry-title', {
            title: slot(title),
            badge: badge && slot(badge.compact),
            detail: slot(detail),
            counted: count !== null,
            ...quantity(count),
        });

        return render('list-entry', stack([titleRow, ...content], true));
    };

    const listGroup = ({ title, content, detail = null, note = null }) => {
        const { rows, filled } = stack(content, true);

        return filled ? render('list-group', { title: slot(title), detail: slot(detail), note: slot(note), rows }) : html('');
    };

    const document = ({ title, content, preheader = null, footer = null, lang = 'en', compact = false }) => {
        const footerRow = footer === null || footer === '' ? null : render('document-footer', { footer: slot(footer) }, 'document-footer-compact');

        return render('document', { title, lang, compact, preheader: preheader ? { text: preheader } : null, ...stack([...content, footerRow], compact) });
    };

    return { document, header, heading, text, columns, statTile, statList, image, card, badge, codeBlock, compactList, listGroup, listEntry, html };
}
