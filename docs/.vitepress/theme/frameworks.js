const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const logo = (d) => ({ box: '0 0 24 24', html: `<path fill="currentColor" d="${d}" />` });

export const FRAMEWORKS = [
    {
        value: 'vue',
        label: 'Vue',
        language: 'vue',
        guides: [
            { text: 'Vue composables', link: '/composables' },
            { text: 'List views in Vue', link: '/vue-list-views' },
        ],
        topics: {
            lists: { text: 'List views in Vue', link: '/vue-list-views', note: 'The code for a whole list: table state, toolbar, selection, columns, saved views and filter panel.' },
        },
        names: {
            option: ({ name }) => ({ name }),
            bound: ({ name }) => ({ name: name === 'modelValue' ? 'v-model' : `v-model:${kebab(name)}` }),
            event: ({ name }) => ({ name }),
            slot: ({ name }) => ({ name }),
        },
        components: {},
        logo: logo('M24 1.61H14.06L12 5.16 9.94 1.61H0L12 22.39ZM12 14.08 5.16 2.23H9.59L12 6.41l2.41-4.18h4.43Z'),
    },
    {
        value: 'html',
        label: 'HTML',
        language: 'html',
        guides: [
            { text: 'HTML elements', link: '/elements' },
            { text: 'List views in HTML', link: '/html-list-views' },
        ],
        topics: {
            lists: { text: 'List views in HTML', link: '/html-list-views', note: 'The markup for a whole list: the pattern of a row, sorting, filters and what a script can ask for.' },
        },
        names: {
            option: ({ name, type }) => (type === 'function' ? { name, hint: 'from a script' } : { name: kebab(name) }),
            bound: ({ name }, api) => ({ name: name === 'modelValue' && !api.props.some((option) => option.name === 'value') ? 'value' : kebab(name) }),
            event: ({ name }) => ({ name: name === 'update:modelValue' ? 'change' : name }),
            slot: ({ name, perEntry }) => (perEntry ? { name, hint: 'as a pattern' } : { name }),
        },
        components: {
            'datagrid/DataTable': '../elements/table/DataTableElement',
        },
        logo: logo('M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z'),
    },
];

/** The languages of code that runs on the server, such as the one that builds a mail. */
export const SERVER_LANGUAGES = [
    { value: 'node', label: 'Node.js' },
    { value: 'php', label: 'PHP' },
];

export const FRAMEWORK_ICONS = Object.fromEntries(FRAMEWORKS.map((framework) => [`doc-framework-${framework.value}`, framework.logo]));
