const OWN_ARROWS = new Set(['slider', 'textbox', 'spinbutton', 'combobox', 'listbox', 'option', 'tab', 'menu', 'menuitem', 'grid', 'tree', 'radio']);
const STEPS = { ArrowLeft: -1, ArrowRight: 1 };

const galleries = new Set();

export function keepsArrows(node) {
    if (!node || node.nodeType !== 1) {
        return false;
    }

    const tag = node.localName;

    return tag === 'input' || tag === 'textarea' || tag === 'select' || node.isContentEditable === true || OWN_ARROWS.has(node.getAttribute?.('role'));
}

export function nothingFocused(node) {
    return !node || node.nodeType !== 1 || node.localName === 'body' || node.localName === 'html';
}

/**
 * The gallery an arrow key belongs to: the one holding the focus, else the one under the pointer
 * while nothing else has the focus. Never two, and none while the focus stands in a control that
 * uses the arrows itself.
 *
 * @param {{contains: (node: Node) => boolean, hovered: () => boolean}[]} entries
 */
export function arrowTarget(entries, node) {
    const holder = entries.find((entry) => entry.contains(node));

    if (holder) {
        return keepsArrows(node) ? null : holder;
    }

    return nothingFocused(node) ? entries.find((entry) => entry.hovered()) ?? null : null;
}

export function stepOf(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return 0;
    }

    return STEPS[event.key] ?? 0;
}

function keydown(event) {
    const direction = stepOf(event);
    const entry = direction ? arrowTarget([...galleries], event.composedPath()[0] ?? event.target) : null;

    if (entry?.step(direction)) {
        event.preventDefault();
    }
}

/**
 * Lets the arrow keys step a gallery on the page. `entry` names the gallery: `contains` tells
 * whether a node lies inside it, `hovered` whether the pointer rests on it, `step` steps and tells
 * whether it could. Returns the function that takes the gallery off again.
 *
 * @param {{contains: (node: Node) => boolean, hovered: () => boolean, step: (direction: number) => boolean}} entry
 */
export function listenForArrows(entry) {
    if (typeof document === 'undefined') {
        return () => {};
    }

    if (galleries.size === 0) {
        document.addEventListener('keydown', keydown);
    }

    galleries.add(entry);

    return () => {
        galleries.delete(entry);

        if (galleries.size === 0) {
            document.removeEventListener('keydown', keydown);
        }
    };
}
