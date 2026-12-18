import { httpClient } from '../http/client.js';
import { createStore } from '../state/store.js';

export function narrowPayload(source, keys, defaults) {
    const result = {};

    for (const key of keys) {
        if (String(source?.[key] ?? '') !== String(defaults[key] ?? '')) {
            result[key] = source[key];
        }
    }

    return result;
}

export function samePayload(a, b) {
    const both = [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])];

    return both.every((key) => String(a?.[key] ?? '') === String(b?.[key] ?? ''));
}

export function activeProfile(reference, own, shared) {
    if (!reference) {
        return null;
    }

    const mine = own.find((profile) => profile.ref === reference);

    if (mine) {
        return { ...mine, owned: true };
    }

    return shared?.ref === reference ? { ...shared, owned: false } : null;
}

/** The active view no longer matches what is on screen. */
export function profileChanged(active, state, keys, defaults) {
    return Boolean(active) && !samePayload(narrowPayload(state, keys, defaults), narrowPayload(active.payload, keys, defaults));
}

/** Something is narrowed at all, so there is a view worth saving. */
export function profileDirty(state, keys, defaults, plain) {
    return keys.some((key) => {
        const base = key in plain ? plain[key] : defaults[key];

        return String(state[key] ?? '') !== String(base ?? '');
    });
}

export function refusalMessage(error) {
    return error?.payload?.errors
        ? Object.values(error.payload.errors).flat()[0]
        : (error?.payload?.message ?? '');
}

export function profileAddress(profileUrl, reference) {
    return String(profileUrl).replace('__REF__', reference);
}

/**
 * The views a person saved for one table, free of any framework: which one is active, whether
 * it has been changed since, and everything needed to save, rename, replace or drop one.
 *
 * `state` is the table's own state record, read and written in place. The saved views, the
 * view opened by link and whether a write is on its way live in `store`: `profiles`, `shared`
 * and `busy`.
 *
 * @param {object} options
 * @param {Record<string, any>} options.state The table's own state.
 * @param {Record<string, any>} options.defaults The state a fresh page starts from.
 * @param {string[]} options.keys Which state keys a view describes.
 * @param {string} options.storeUrl Where a new view is posted.
 * @param {string} options.profileUrl Address of one view, with `__REF__` where its reference goes.
 * @param {string} [options.stateKey] The state key holding the active reference, `view` by default.
 * @param {Array<object>} [options.initial] The views the server sent with the page.
 * @param {object|null} [options.shared] A view opened by link that belongs to somebody else.
 * @param {Record<string, any>} [options.plain] What "unchanged" means per key, where it differs from `defaults`.
 * @param {(payload: object, options?: object) => void} options.apply Puts a view's payload into the table.
 * @param {(message: string) => void} [options.onError] Told when a write is refused.
 * @param {{ send: Function }} [options.http] Request client; the library's own when omitted.
 */
export function createViewProfiles(options) {
    const {
        state,
        defaults,
        keys,
        storeUrl,
        profileUrl,
        stateKey = 'view',
        initial = [],
        shared = null,
        plain = {},
        apply,
        onError = null,
        http = httpClient,
    } = options;

    const store = createStore({ profiles: [...initial], shared: shared?.owned === false ? shared : null, busy: false });

    function active() {
        return activeProfile(state[stateKey], store.get().profiles, store.get().shared);
    }

    /** What the table currently describes, as a view would store it. */
    function payload() {
        return narrowPayload(state, keys, defaults);
    }

    function changed() {
        return profileChanged(active(), state, keys, defaults);
    }

    function dirty() {
        return profileDirty(state, keys, defaults, plain);
    }

    async function call(url, method, body) {
        store.set({ busy: true });

        try {
            const { data } = await http.send(url, method, body);

            return data?.data ?? null;
        } catch (error) {
            onError?.(refusalMessage(error));

            return null;
        } finally {
            store.set({ busy: false });
        }
    }

    async function patchActive(body) {
        const target = active();
        const result = target?.owned ? await call(profileAddress(profileUrl, target.ref), 'PATCH', body) : null;

        if (result) {
            store.set({ profiles: result.profiles });
        }
    }

    async function save(name) {
        const result = await call(storeUrl, 'POST', { name, payload: payload() });

        if (!result) {
            return;
        }

        store.set({ profiles: result.profiles, shared: null });
        state[stateKey] = result.profile.ref;
    }

    function replace() {
        return patchActive({ payload: payload() });
    }

    function rename(name) {
        return patchActive({ name });
    }

    function setDefault(on) {
        return patchActive({ is_default: Boolean(on) });
    }

    async function remove() {
        const target = active();

        if (!target?.owned) {
            return false;
        }

        const result = await call(profileAddress(profileUrl, target.ref), 'DELETE');

        if (!result) {
            return false;
        }

        store.set({ profiles: result.profiles });
        state[stateKey] = '';

        return true;
    }

    /** Every key a view describes goes back to its default, then the view is written over it. */
    function write(next) {
        for (const key of keys) {
            state[key] = defaults[key];
        }

        Object.assign(state, next || {});
    }

    function open(profile, options = {}) {
        write(profile.payload || {});
        state[stateKey] = profile.ref;
        apply(profile.payload || {}, options);
    }

    function reset() {
        write({});
        state[stateKey] = '';
        apply({});
    }

    function openDefault() {
        if (state[stateKey]) {
            return null;
        }

        const target = store.get().profiles.find((profile) => profile.is_default);

        if (!target) {
            return null;
        }

        // Arriving is not a step the reader took, so this view replaces the entry instead of adding one.
        open(target, { push: false });

        return target;
    }

    function view() {
        const { profiles, busy } = store.get();

        return { profiles, active: active(), changed: changed(), dirty: dirty(), busy };
    }

    return { store, view, subscribe: store.subscribe, active, changed, dirty, payload, save, replace, rename, remove, open, reset, write, setDefault, openDefault };
}
