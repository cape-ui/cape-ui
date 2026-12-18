import { createCommentVNode, getCurrentInstance, h, onBeforeUnmount, onMounted, onUpdated } from 'vue';

export const PARK_TAG = 'cape-parked';

// `cape-click="toggle"` on a node in a slot calls what the slot hands out under that name, such as the `toggle` of a menu's trigger.
const HANDLER = 'cape-';

// How long content of a slot that is leaving may stay where it is, for a dialog that fades out.
const LEAVING_FRAMES = 120;

const wired = new WeakSet();

// Every place a set of nodes is drawn at, in the order they came; the latest holds the nodes the page knows, the others copies.
const holdersOf = new WeakMap();

// A copy goes without its id, so `getElementById` keeps finding the node the page knows.
function copyOf(node) {
    const copy = node.capeCopy ? node.capeCopy(copyOf) : node.cloneNode(false);

    if (!node.capeCopy) {
        node.childNodes.forEach((child) => copy.append(copyOf(child)));
    }

    copy.removeAttribute?.('id');

    return copy;
}

function isElement(node) {
    return node.nodeType === Node.ELEMENT_NODE;
}

// The slot closest around a node answers first; a name it does not know is looked for in the slots further out.
function handedOut(node, name) {
    return [...(node.capeScopes?.values() ?? [])].reverse().map((scope) => scope()[name]).find(Boolean);
}

function wire(node) {
    if (wired.has(node)) {
        return;
    }

    wired.add(node);
    [...node.attributes].filter((attribute) => attribute.name.startsWith(HANDLER)).forEach((attribute) => {
        node.addEventListener(attribute.name.slice(HANDLER.length), (event) => handedOut(node, attribute.value)?.(event));
    });
}

/**
 * Nodes put into the page by hand take part as content of a slot does: each carries what a Vue
 * child at this place would be provided with, and `cape-<event>` calls what `scope()` hands out.
 * `slot` stands for the place across redraws. An outer slot is always drawn before one inside it,
 * so the order in which a node first met them is the order they are nested in.
 */
export function adopt(nodes, provides, scope, slot = scope) {
    nodes.filter(isElement).forEach((node) => {
        node.capeProvides = provides;
        [node, ...node.querySelectorAll('*')].forEach((inner) => {
            inner.capeScopes ??= new Map();
            inner.capeScopes.set(slot, scope);
            wire(inner);
        });
    });
}

function swap(from, to) {
    from.forEach((node, at) => node.replaceWith(to[at]));
}

/**
 * Shows nodes the page wrote between the tags of an element at the place a slot is drawn, as
 * siblings there and without a wrapper, so `children`, `:first-child` and spacing between siblings
 * hold as they do in Vue. Each node carries what a Vue child at this place would be provided with,
 * so an element among the nodes joins the component tree it visually sits in.
 */
export const DomSlot = {
    name: 'CapeDomSlot',
    props: { nodes: { type: Array, required: true }, park: { type: Object, default: null }, scope: { type: Object, default: () => ({}) } },
    setup(props) {
        const instance = getCurrentInstance();
        const holder = { shown: [], gone: false };

        function hold(nodes) {
            holder.shown = nodes;
            adopt(nodes, instance.provides, () => props.scope, props.nodes);
        }

        function place() {
            const anchor = instance.subTree.el;
            const { shown } = holder;

            if (shown.length === 0 || shown[shown.length - 1].nextSibling !== anchor) {
                anchor.before(...shown);
            }
        }

        onMounted(() => {
            const holders = holdersOf.get(props.nodes) ?? [];
            const latest = holders[holders.length - 1];

            // A slot drawn at a second place at once, such as a navigation and its drawer, moves the page's nodes there and leaves copies behind.
            if (latest) {
                const copies = props.nodes.map(copyOf);

                swap(props.nodes, copies);
                latest.hold(copies);
            }

            holdersOf.set(props.nodes, [...holders, { hold, holder }]);
            hold(props.nodes);
            place();
        });

        onUpdated(place);

        onBeforeUnmount(() => {
            const holders = holdersOf.get(props.nodes) ?? [];
            const others = holders.filter((entry) => entry.holder !== holder);
            const leaving = holder.shown;

            holdersOf.set(props.nodes, others);

            if (leaving !== props.nodes) {
                leaving.forEach((node) => node.remove());

                return;
            }

            let frames = 0;

            // Back to where the page can still find them, once what they stood in has left the page.
            const handBack = () => {
                if (holdersOf.get(props.nodes)?.some((entry) => entry.holder.shown === props.nodes)) {
                    return;
                }

                if (leaving.some((node) => node.isConnected) && ++frames < LEAVING_FRAMES && typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(handBack);

                    return;
                }

                const remaining = holdersOf.get(props.nodes) ?? [];
                const next = remaining[remaining.length - 1];

                if (next) {
                    const copies = next.holder.shown;

                    swap(copies, props.nodes);
                    next.hold(props.nodes);

                    return;
                }

                leaving.filter(isElement).forEach((node) => {
                    delete node.capeProvides;
                });
                props.park?.append(...leaving);
            };

            Promise.resolve().then(handBack);
        });

        return () => createCommentVNode('cape-slot');
    },
};

export function slotsFrom(captured, park) {
    return Object.fromEntries(Object.entries(captured).map(([name, nodes]) => [name, (scope) => h(DomSlot, { nodes, park, scope, key: name })]));
}

function isBlank(node) {
    return node.nodeType === Node.COMMENT_NODE || (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === '');
}

function isText(node) {
    return node.nodeType === Node.TEXT_NODE;
}

// As Vue reads a template: runs of whitespace are one space, and none stands at the edges of a slot.
function condensed(nodes) {
    nodes.filter(isText).forEach((node) => {
        node.textContent = node.textContent.replace(/\s+/g, ' ');
    });

    if (nodes.length > 0 && isText(nodes[0])) {
        nodes[0].textContent = nodes[0].textContent.trimStart();
    }

    if (nodes.length > 0 && isText(nodes[nodes.length - 1])) {
        nodes[nodes.length - 1].textContent = nodes[nodes.length - 1].textContent.trimEnd();
    }

    return nodes;
}

/** Takes what stands between the tags out of the element, grouped by the `slot` each node names. */
export function captureSlots(element) {
    const captured = {};

    [...element.childNodes].forEach((node) => {
        node.remove();

        if (isBlank(node)) {
            return;
        }

        const name = (isElement(node) && node.getAttribute('slot')) || 'default';
        const content = node instanceof HTMLTemplateElement ? [...node.content.childNodes].filter((child) => !isBlank(child)) : [node];

        captured[name] = [...(captured[name] ?? []), ...content];
    });

    Object.values(captured).forEach(condensed);

    return captured;
}

export function copiedSlots(captured, copy) {
    return Object.fromEntries(Object.entries(captured).map(([name, nodes]) => [name, nodes.map(copy)]));
}

/** A hidden place inside the element for content that is not drawn at the moment. */
export function parkFor(element, captured) {
    const park = document.createElement(PARK_TAG);

    park.hidden = true;
    park.style.display = 'none';
    element.append(park);
    park.append(...Object.values(captured).flat());

    return park;
}
