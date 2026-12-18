/* A value is clipped when a field holds more than it shows, or a label is cut without an ellipsis saying so. */
export function clippedValues() {
    const found = [];
    const name = (node) => `${node.tagName.toLowerCase()}.${(node.className.toString().match(/cape-[a-z_-]+/) ?? [node.className.toString().slice(0, 40)])[0]}`;

    document.querySelectorAll('.doc-example__stage input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color])').forEach((input) => {
        if (input.value !== '' && input.clientWidth > 0 && input.scrollWidth > input.clientWidth + 1) {
            found.push(`${name(input.closest('[class*="cape-"]') ?? input)} shows "${input.value}" cut by ${input.scrollWidth - input.clientWidth}px`);
        }
    });

    document.querySelectorAll('.doc-example__stage [class*="cape-"] *').forEach((node) => {
        const style = getComputedStyle(node);
        const ownText = [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim() !== '');

        if (!ownText || node.clientWidth === 0 || node.matches('.sr-only') || style.overflowX === 'visible' || style.textOverflow === 'ellipsis' || style.overflowX === 'auto' || style.overflowX === 'scroll') {
            return;
        }

        if (node.scrollWidth > node.clientWidth + 1) {
            found.push(`${name(node)} cuts "${node.textContent.trim().slice(0, 40)}" by ${node.scrollWidth - node.clientWidth}px`);
        }
    });

    return [...new Set(found)];
}
