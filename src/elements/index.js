import * as library from '../vue/index.js';
import DataTableElement from './table/DataTableElement.vue';
import { defineElements, elementOf } from './element.js';
import { labelWritten, optionsWritten, tableRead, tableUnwrapped } from './markup.js';
import { kebab } from './values.js';

const PREFIX = 'cape-';

const settings = {};
const included = {};
const toasts = library.createToasts();
const confirm = library.createConfirm();

const PASSES_ON = { SelectMenu: library.Combobox };

function prepare(app) {
    app.use(library.cape, settings);
    app.provide(library.TOASTS_KEY, toasts);
    app.provide(library.CONFIRM_KEY, confirm);

    if (settings.icons) {
        app.provide(library.ICONS_KEY, settings.icons);
    }
}

function isComponent(name, value) {
    return /^[A-Z]/.test(name) && value !== null && typeof value === 'object' && ('setup' in value || 'render' in value);
}

function readerOf(name, Component) {
    const props = Component.props ?? {};

    if (name === 'Table') {
        return tableUnwrapped;
    }

    if ('options' in props) {
        return optionsWritten;
    }

    if ('label' in props && name === 'Button') {
        return labelWritten;
    }

    return null;
}

let built = null;

function build() {
    const generic = Object.entries({ ...library, ...included })
        .filter(([name, value]) => isComponent(name, value) && name !== 'DataTable')
        .map(([name, Component]) => [PREFIX + kebab(name), elementOf(Component, { read: readerOf(name, PASSES_ON[name] ?? Component), setup: prepare, like: PASSES_ON[name] ?? Component })]);

    // The table stands last: the fields that filter it exist by the time it reads what they hold.
    return { ...Object.fromEntries(generic), [`${PREFIX}data-table`]: elementOf(DataTableElement, { read: tableRead, setup: prepare }) };
}

function elements() {
    built ??= build();

    return built;
}

/** The names of all elements, for a page that wants to list or check them. */
export function tags() {
    return Object.keys(elements());
}

/**
 * Sets what `app.use(cape, …)` takes in a Vue application (`theme`, `t`, `locale`, `http`, `navigate`,
 * `viewState`) and `icons`, the set `provideIcons` takes. Call it before the page has loaded.
 */
export function configure(options = {}) {
    Object.assign(settings, options);
}

/**
 * Makes elements of components with an entry of their own, such as the text editor:
 * `include({ WysiwygEditor })`. Call it right after the import, before the page has loaded.
 */
export function include(components) {
    Object.assign(included, components);
}

let settled;

/** Resolves once the elements exist, for a script that reads or sets values right away. */
export const ready = new Promise((resolve) => {
    settled = resolve;
});

export function define() {
    defineElements(elements());
    settled();
}

export const ask = confirm.ask;

export { toasts as toast };

export { BUILTIN_ICONS, createHttpClient, openLightbox } from '../vue/index.js';

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', define, { once: true });
    } else {
        // Waits for the importing module to finish, so a configure() right after the import still applies.
        queueMicrotask(define);
    }
}
