import '../style.css';
import './house.css';
import { createApp, defineComponent, h, nextTick, shallowRef } from 'vue';
import * as Cape from '@cape-ui/cape-ui/vue';

const NAMES = /\.(size|variant|radio|mediaRatio)$|^navTree\.(listStyle|highlight|highlightColor|textColor|groupSurface|headings)$|^tabs\.variants\.\w+\.button\./;

const scene = shallowRef([]);

let app = null;

function isClassList(path, value) {
    return typeof value === 'string' && !NAMES.test(path.join('.'));
}

function entriesOf(part, path = []) {
    return Object.entries(part).flatMap(([key, value]) => {
        if (value && typeof value === 'object') {
            return entriesOf(value, [...path, key]);
        }

        return isClassList([...path, key], value) ? [[...path, key].join('.')] : [];
    });
}

function markedTheme(part = Cape.defaultTheme, path = []) {
    return Object.fromEntries(Object.entries(part).map(([key, value]) => {
        if (value && typeof value === 'object') {
            return [key, markedTheme(value, [...path, key])];
        }

        return [key, isClassList([...path, key], value) ? `${value} theme:${[...path, key].join('.')}` : value];
    }));
}

function content(value) {
    return () => (Array.isArray(value) ? value.map(piece) : value);
}

function piece([name, props = {}, slots = {}]) {
    const named = typeof slots === 'string' || Array.isArray(slots) ? { default: slots } : slots;

    return h(Cape[name], props, Object.fromEntries(Object.entries(named).map(([slot, value]) => [slot, content(value)])));
}

const Region = defineComponent({
    props: { theme: { type: Object, required: true } },
    setup(props, { slots }) {
        Cape.provideTheme(props.theme);

        return () => h('section', slots.default());
    },
});

const Page = defineComponent({
    props: { region: { type: Object, default: null }, toasts: { type: Array, required: true }, icons: { type: Object, required: true } },
    setup(props) {
        Cape.provideIcons(props.icons);

        const toast = Cape.provideToasts();

        props.toasts.forEach((request) => toast.show(request));

        return () => h('div', { class: 'flex flex-col items-start gap-4' }, [
            ...(props.region ? [h(Region, { theme: props.region }, content(scene.value))] : scene.value.map(piece)),
            ...(props.toasts.length ? [h(Cape.ToastHost)] : []),
        ]);
    },
});

window.theming = {
    entries: () => entriesOf(Cape.defaultTheme),
    async draw(pieces, { theme = {}, marked = false, region = null, toasts = [], icons = {} } = {}) {
        app?.unmount();
        scene.value = pieces;
        app = createApp(Page, { region, toasts, icons });
        app.use(Cape.cape, { theme: marked ? Cape.mergeTheme(markedTheme(), theme) : theme });
        app.mount('#app');
        await nextTick();
    },
    async change(pieces) {
        scene.value = pieces;
        await nextTick();
    },
    reached: () => [...document.querySelectorAll('[class*="theme:"]')]
        .flatMap((node) => node.getAttribute('class').match(/theme:[\w.-]+/g))
        .map((entry) => entry.slice('theme:'.length)),
};
