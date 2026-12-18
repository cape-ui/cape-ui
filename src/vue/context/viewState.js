import { inject, provide } from 'vue';

export const VIEW_STATE_KEY = Symbol.for('cape-ui.view-state');

/**
 * Lets a host that swaps pages without a reload keep what a view had on screen.
 *
 * `restored` is what the host kept from the last visit, keyed as the views registered it;
 * `register(key, snapshot)` and `unregister(key)` tell the host what to keep next time.
 * `navigateEvent` names a cancellable document event the host's router fires before a history
 * move, with `detail.history` and `detail.url`; a view cancels it for moves it handles itself.
 * `historyState(url, current)` returns the history entry state a view writes for `url`, for a
 * router that keeps its own bookkeeping in there.
 *
 * @param {{ restored?: Record<string, any> | null, register: Function, unregister: Function, navigateEvent?: string, historyState?: Function }} keeper
 */
export function provideViewState(keeper) {
    provide(VIEW_STATE_KEY, keeper);
}

/**
 * @returns {{ restored?: Record<string, any> | null, register: Function, unregister: Function, navigateEvent?: string } | null}
 */
export function useViewState() {
    return inject(VIEW_STATE_KEY, null);
}
