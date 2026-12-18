import { getCurrentInstance, h, watch } from 'vue';
import { adopt } from '../domSlot.js';
import { entryFrom, fieldsOf, valueAt } from './pattern.js';

const rowsOf = new WeakMap();

// What a tick box in a pattern calls to select its entry; the same box then shows whether it is.
const SELECTS = '[cape-change="select"]';

const CHOSEN = 'bg-cape-primary-50 dark:bg-cape-primary-500/10';

/** What the server sent for the entry a node stands in, `null` outside of one. */
export function rowOf(node) {
    for (let place = node; place; place = place.parentElement) {
        if (rowsOf.has(place)) {
            return rowsOf.get(place);
        }
    }

    return null;
}

// With `^` Vue writes the attribute as it stands in HTML, for names it keeps for itself and for elements that read their options from attributes.
function attributesOf(node) {
    return Object.fromEntries([...node.attributes].map(({ name, value }) => [name === 'class' ? name : `^${name}`, value]));
}

function contentOf(node) {
    return [...(node?.childNodes ?? [])].map((child) => document.importNode(child, true));
}

/**
 * One entry drawn after a pattern, such as a row of the server or an option of a select. A `<tr>` is
 * drawn cell by cell, so a cell of the table itself may stand before those of the pattern and a
 * hidden column leaves its cell out. Content is put in before the entry reaches the page, because an
 * element among it reads what stands between its tags when it arrives there. Without a `row` the
 * pattern is drawn as it is written.
 */
export const PatternEntry = {
    name: 'CapePatternEntry',
    props: {
        pattern: { type: null, required: true },
        row: { type: Object, default: null },
        actions: { type: Object, default: () => ({}) },
        columns: { type: Array, default: () => [] },
        chosen: { type: Boolean, default: false },
    },
    setup(props, { slots }) {
        const { provides } = getCurrentInstance();
        const boxes = new Set();
        let drawn = {};

        const scope = () => props.actions;

        function tick() {
            boxes.forEach((box) => {
                box.checked = props.chosen;
            });
        }

        function join(nodes) {
            adopt(nodes, provides, scope);
            nodes.forEach((node) => [...(node.matches(SELECTS) ? [node] : []), ...node.querySelectorAll(SELECTS)].forEach((box) => boxes.add(box)));
            tick();
        }

        function leave({ el }) {
            boxes.forEach((box) => el.contains(box) && boxes.delete(box));
        }

        watch(() => props.chosen, tick);

        function keep({ el }) {
            if (props.row) {
                rowsOf.set(el, props.row);
            }
        }

        // Only what the pattern shows counts: an entry whose other fields change stays as it is, with what was typed into it.
        function current() {
            const { pattern, row } = props;
            const stamp = row ? JSON.stringify(fieldsOf(pattern).map((field) => valueAt(row, field) ?? null)) : '';

            if (drawn.pattern !== pattern || drawn.stamp !== stamp) {
                drawn = { pattern, stamp, entry: row ? entryFrom(pattern, row) : pattern };
            }

            return drawn;
        }

        function cells(entry, stamp) {
            return props.columns.filter((column) => column.shown !== false).map((column) => {
                const cell = entry.cells[column.at];

                return h(cell?.localName ?? 'td', {
                    ...(cell ? attributesOf(cell) : {}),
                    class: [column.numeric ? 'text-right tabular-nums' : '', cell?.className ?? ''],
                    key: `${column.at}:${stamp}`,
                    onVnodeBeforeMount: ({ el }) => {
                        el.replaceChildren(...contentOf(cell));
                        join([...el.children]);
                    },
                    onVnodeBeforeUnmount: leave,
                });
            });
        }

        return () => {
            const { entry, stamp } = current();

            if (entry.localName === 'tr') {
                return h('tr', { ...attributesOf(entry), class: [entry.className, props.chosen ? CHOSEN : ''], onVnodeBeforeMount: keep, onVnodeUpdated: keep }, [slots.before?.(), ...cells(entry, stamp)]);
            }

            return h(entry.localName, {
                ...attributesOf(entry),
                key: stamp,
                onVnodeBeforeMount: (vnode) => {
                    keep(vnode);
                    vnode.el.replaceChildren(...contentOf(entry));
                    join([vnode.el]);
                },
                onVnodeUpdated: keep,
                onVnodeBeforeUnmount: leave,
            });
        };
    },
};
