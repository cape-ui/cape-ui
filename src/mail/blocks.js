import Mustache from 'mustache';
import { VARIANTS } from './roles.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);

/** Finished HTML. Whatever is not wrapped in it counts as text and is escaped. */
class MailHtml {
    #html;

    constructor(html) {
        this.#html = String(html);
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

function known(variant) {
    if (!VARIANTS.includes(variant)) {
        throw new Error(`Unknown mail variant "${variant}". Known are ${VARIANTS.join(', ')}.`);
    }

    return variant;
}

/** The blocks on a set of finished templates. */
export function createBlocks(templates) {
    const render = (name, view) => new MailHtml(Mustache.render(templates[name], view, {}, { escape }));

    const block = (part) => {
        if (part === null || part === undefined || part === '') {
            return '';
        }

        return String(part instanceof MailHtml ? part : text({ text: part }));
    };

    const stack = (parts) => {
        const rows = parts.map(block).filter((html) => html !== '').map((html, index) => ({ html, first: index === 0 }));

        return { rows, filled: rows.length > 0 };
    };

    const html = (value) => new MailHtml(value);

    const text = ({ text }) => render('text', { text: slot(text) });

    const header = ({ title, subtitle = null }) => render('header', { title: slot(title), subtitle: slot(subtitle) });

    const heading = ({ text }) => render('heading', { text: slot(text) });

    const columns = ({ left, right }) => render('columns', { left: block(left), right: block(right) });

    const image = ({ src, alt, width }) => render('image', { src, alt, width });

    const badge = ({ label, variant = 'neutral' }) => render(`badge-${known(variant)}`, { label: slot(label) });

    const statTile = ({ value, label, note = null, variant = 'neutral', image = null }) =>
        render('stat-tile', stack([render(`stat-figure-${known(variant)}`, { value, label: slot(label), note: slot(note) }), image]));

    const card = ({ title = null, badge = null, content = [], footer = null }) =>
        render('card', stack([
            title === null && badge === null ? null : render('card-title', { title: slot(title), badge: slot(badge) }),
            ...content,
            footer === null ? null : render('card-footer', { footer: slot(footer) }),
        ]));

    const codeBlock = ({ lines }) => (lines.length === 0 ? html('') : render('code-block', { firstLine: lines[0], furtherLines: lines.slice(1) }));

    const compactList = ({ rows }) =>
        rows.length === 0 ? html('') : render('compact-list', { rows: rows.map(({ count, name, detail = null }) => ({ count, name: slot(name), detail: slot(detail) })) });

    const document = ({ title, content, preheader = null, footer = null, lang = 'en' }) =>
        render('document', {
            title,
            lang,
            preheader: preheader ? { text: preheader } : null,
            ...stack([...content, footer === null || footer === '' ? null : render('document-footer', { footer: slot(footer) })]),
        });

    return { document, header, heading, text, columns, statTile, image, card, badge, codeBlock, compactList, html };
}
