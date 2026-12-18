import { isMac } from '../behaviour/platform.js';
import { createStore, deferred } from '../state/store.js';
import { createRecentHits } from './recentHits.js';

export const ALL_GROUPS = '';

const SEARCH_DELAY = 150;

export function indexHits(groups) {
    let index = 0;

    return groups.map((group) => ({
        ...group,
        hits: group.hits.map((hit) => ({ hit, index: index++ })),
    }));
}

export function shortcutKeyOf(shortcut) {
    return typeof shortcut === 'string' ? shortcut.toLowerCase() : '';
}

export function shortcutHint(shortcut, isMac) {
    const key = shortcutKeyOf(shortcut);

    return key ? `${isMac ? '⌘' : 'Ctrl '}${key.toUpperCase()}` : '';
}

export function stepAround(at, step, count) {
    return (at + step + count) % count;
}

/**
 * The behaviour of a search over the whole application. `read` returns `searchUrl`, `recentUrl`,
 * `recentKey`, `recentLimit` and `shortcut`; `words` returns the labels `all` and `recent`;
 * `icons` is the registry the icons of an answer are added to; `http` and `navigate` are the
 * application's own; `elements.input` is the search input and `elements.results` whatever
 * offers `revealActive()`.
 *
 * @param {{read: () => object, words: () => {all: string, recent: string}, icons: Record<string, unknown>, http: object, navigate: (url: string) => void, elements?: {input?: () => HTMLElement|null, results?: () => {revealActive: () => void}|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createGlobalSearch({ read, words, icons, http, navigate, elements = {}, afterRender = deferred }) {
    const recent = createRecentHits(read().recentKey, read().recentLimit, read().recentUrl, http);
    const store = createStore({ isOpen: false, query: '', groups: [], tips: [], isLoading: false, hasError: false, activeIndex: 0, activeGroup: ALL_GROUPS, activeLabel: '' });

    let request = null;
    let tipsRequested = false;
    let debounce = null;

    function view() {
        const state = store.get();
        const hasQuery = state.query.trim() !== '';
        const total = state.groups.reduce((sum, group) => sum + group.hits.length, 0);
        const filtered = state.activeGroup !== ALL_GROUPS;
        // A source that stops answering loses its group, so the chosen tab stays in place, empty, until left.
        const missingGroup = hasQuery && filtered && !state.groups.some((group) => group.key === state.activeGroup)
            ? { key: state.activeGroup, label: state.activeLabel }
            : null;
        const recentHits = recent.store.get().hits;

        return {
            isOpen: state.isOpen,
            query: state.query,
            term: state.query.trim(),
            tips: state.tips,
            isLoading: state.isLoading,
            hasError: state.hasError,
            activeIndex: state.activeIndex,
            activeGroup: state.activeGroup,
            hasQuery,
            total,
            missingGroup,
            tabs: [
                { key: ALL_GROUPS, label: words().all, count: total },
                ...state.groups.map((group) => ({ key: group.key, label: group.label, count: group.hits.length })),
                ...(missingGroup ? [{ ...missingGroup, count: 0 }] : []),
            ],
            shortcutHint: shortcutHint(read().shortcut, isMac),
            showsTabs: hasQuery && (state.groups.length > 1 || filtered),
            visibleGroups: hasQuery
                ? (filtered ? state.groups.filter((group) => group.key === state.activeGroup) : state.groups)
                : (recentHits.length > 0 ? [{ key: 'recent', label: words().recent, hits: recentHits }] : []),
        };
    }

    function flatHits() {
        return view().visibleGroups.flatMap((group) => group.hits);
    }

    function focusInput() {
        afterRender(() => requestAnimationFrame(() => elements.input?.()?.focus()));
    }

    function selectGroup(key) {
        store.set({ activeGroup: key });
        store.set({ activeLabel: view().tabs.find((tab) => tab.key === key)?.label ?? '', activeIndex: 0 });
        focusInput();
    }

    async function search(term, signal) {
        const { data } = await http.get(read().searchUrl, { params: { q: term }, signal });

        return data?.data ?? {};
    }

    // Recent hits kept on the server are asked for on every opening: a record may have moved on since.
    async function loadIdle() {
        if (tipsRequested && !read().recentUrl) {
            return;
        }

        tipsRequested = true;

        try {
            const data = await search('');

            store.set({ tips: data.tips ?? [] });
            Object.assign(icons, data.icons ?? {});
            recent.load(data.recent);
        } catch {
            tipsRequested = false;
        }
    }

    function open() {
        store.set({ isOpen: true, activeIndex: 0, activeGroup: ALL_GROUPS });
        loadIdle();
        Object.assign(icons, recent.store.get().icons);
        // The modal focuses its first control on open; the input takes focus after it.
        focusInput();
    }

    function close() {
        store.set({ isOpen: false });
        request?.abort();
    }

    async function fetchHits(term) {
        request?.abort();
        request = new AbortController();
        store.set({ isLoading: true, hasError: false });

        try {
            const data = await search(term, request.signal);

            Object.assign(icons, data.icons ?? {});
            store.set({ groups: data.groups ?? [], activeIndex: 0 });
        } catch (error) {
            if (error?.name !== 'AbortError') {
                store.set({ hasError: true });
            }
        } finally {
            store.set({ isLoading: false });
        }
    }

    function setQuery(query) {
        if (query === store.get().query) {
            return;
        }

        store.set({ query });
        clearTimeout(debounce);

        if (query.trim() === '') {
            request?.abort();
            store.set({ groups: [], isLoading: false, hasError: false, activeIndex: 0 });

            return;
        }

        debounce = setTimeout(() => fetchHits(query.trim()), SEARCH_DELAY);
    }

    function retry() {
        fetchHits(store.get().query.trim());
    }

    function applyTip(example) {
        setQuery(example);
        focusInput();
    }

    function hover(index) {
        store.set({ activeIndex: index });
    }

    function visit(hit) {
        recent.remember(hit, icons[hit.icon]);
        close();
        setQuery('');
        navigate(hit.url);
    }

    function stepHit(step) {
        const count = flatHits().length;

        if (count > 0) {
            store.set({ activeIndex: stepAround(store.get().activeIndex, step, count) });
            afterRender(() => elements.results?.()?.revealActive());
        }
    }

    function stepGroup(event) {
        const { tabs, activeGroup } = view();
        const keys = tabs.filter((tab) => tab.count > 0 || tab.key === activeGroup).map((tab) => tab.key);
        const at = keys.indexOf(activeGroup);

        if (keys.length > 1 && at !== -1) {
            event.preventDefault();
            selectGroup(keys[stepAround(at, event.key === 'ArrowRight' ? 1 : -1, keys.length)]);
        }
    }

    function keydown(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            stepHit(event.key === 'ArrowDown' ? 1 : -1);
        }

        if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && view().showsTabs) {
            stepGroup(event);
        }

        const hit = flatHits()[store.get().activeIndex];

        if (event.key === 'Enter' && hit) {
            event.preventDefault();
            visit(hit);
        }
    }

    function onGlobalKeydown(event) {
        const key = shortcutKeyOf(read().shortcut);

        if (key && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === key) {
            event.preventDefault();
            store.get().isOpen ? close() : open();
        }
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), recent.store.subscribe(listener)];

        return () => stops.forEach((stop) => stop());
    }

    function mount() {
        window.addEventListener('keydown', onGlobalKeydown);
    }

    function destroy() {
        if (typeof window !== 'undefined') {
            window.removeEventListener('keydown', onGlobalKeydown);
        }

        request?.abort();
        clearTimeout(debounce);
    }

    return { view, subscribe, mount, destroy, open, close, setQuery, retry, applyTip, hover, visit, selectGroup, keydown, onGlobalKeydown };
}
