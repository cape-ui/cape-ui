import tokens from './theme.css?raw';

const DARK = '@custom-variant dark (&:where(.dark, .dark *));';

/**
 * Tells Tailwind in the browser the tokens and the dark class. A page that loads it would otherwise
 * write the plain classes of the components again, behind the stylesheet, and lose their dark colours.
 * The element means nothing to a page without it, and one of the page's own after it still wins.
 */
export function introduceToBrowserTailwind() {
    const style = document.createElement('style');

    // Its comments name an import, which would keep Tailwind from adding its own.
    style.textContent = `${tokens.replace(/\/\*[\s\S]*?\*\//g, '').replace('@theme {', '@theme reference {').replace('@theme inline {', '@theme inline reference {')}\n${DARK}`;
    style.type = 'text/tailwindcss';
    document.head.prepend(style);
}
