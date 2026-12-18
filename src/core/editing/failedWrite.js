/**
 * The message of a write that failed, in a place where it stands in for the value: a person can
 * close it and sees the value from before again. `error` stays a setting of the host, so closing is
 * kept here and told as `cancel`. A new message, another finished write and a new attempt show it again.
 *
 * `store` is the store of the controller and gets the key `dismissed`, `reactions` its reactions.
 */
export function createFailedWrite({ read, emit, store, reactions }) {
    store.set({ dismissed: false });

    function message() {
        return store.get().dismissed ? '' : read().error || '';
    }

    function dismiss() {
        if (message() === '') {
            return;
        }

        store.set({ dismissed: true });
        emit('cancel');
    }

    function renew() {
        store.set({ dismissed: false });
    }

    reactions.onSetting([() => read().error, () => read().saving], renew);

    return { message, dismiss, renew };
}
