import { computed, getCurrentScope, onScopeDispose, ref } from 'vue';
import { activeProfile, createViewProfiles, profileChanged, profileDirty } from '../../../core/datagrid/viewProfiles.js';
import { useHttpClient } from '../../context/http.js';
import { storeRef } from './storeRef.js';

/**
 * The views a person saved for one table: which one is active, whether it has been changed
 * since, and everything needed to save, rename, replace or drop one.
 *
 * A table hands over its state and the keys a view describes; the wording, the menu and what
 * counts as "the plain view" stay with the caller.
 *
 * @param {object} options
 * @param {import('vue').Reactive<Record<string, any>>} options.state The table's own state.
 * @param {Record<string, any>} options.defaults The state a fresh page starts from.
 * @param {string[]} options.keys Which state keys a view describes.
 * @param {string} options.storeUrl Where a new view is posted.
 * @param {string} options.profileUrl Address of one view, with `__REF__` where its reference goes.
 * @param {string} [options.stateKey] The state key holding the active reference, `view` by default.
 * @param {Array<object>} [options.initial] The views the server sent with the page.
 * @param {object|null} [options.shared] A view opened by link that belongs to somebody else.
 * @param {Record<string, any>} [options.plain] What "unchanged" means per key, where it differs
 *   from `defaults` — a remembered column set, for instance.
 * @param {(payload: object) => void} options.apply Puts a view's payload into the table.
 * @param {(message: string) => void} [options.onError] Told when a write is refused.
 * @param {{ send: Function }} [options.http] Request client; defaults to the one the application provided.
 */
export function useViewProfiles(options) {
    const { state, defaults, keys, stateKey = 'view', plain = {}, http = null } = options;

    const views = createViewProfiles({ ...options, http: http ?? useHttpClient() });

    const own = storeRef(views.store, 'profiles');
    const busy = storeRef(views.store, 'busy');
    const sharedProfile = ref(views.store.get().shared);

    const stop = views.subscribe((stored) => {
        sharedProfile.value = stored.shared;
    });

    if (getCurrentScope()) {
        onScopeDispose(stop);
    }

    const active = computed(() => activeProfile(state[stateKey], own.value, sharedProfile.value));
    const changed = computed(() => profileChanged(active.value, state, keys, defaults));
    const dirty = computed(() => profileDirty(state, keys, defaults, plain));

    return {
        profiles: own,
        active,
        changed,
        dirty,
        busy,
        payload: views.payload,
        save: views.save,
        replace: views.replace,
        rename: views.rename,
        remove: views.remove,
        open: views.open,
        reset: views.reset,
        write: views.write,
        setDefault: views.setDefault,
        openDefault: views.openDefault,
    };
}
