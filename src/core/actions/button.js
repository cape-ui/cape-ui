import { createStore } from '../state/store.js';

export function forwardClick(event, disabled, emit) {
    if (disabled) {
        // A disabled anchor still follows its href, so the navigation has to be called off.
        event.preventDefault();

        return;
    }

    emit('click', event);
}

export function createButton({ read, emit }) {
    const store = createStore({ menuOpen: false });

    function isDisabled() {
        return read().disabled || read().loading;
    }

    function actionClick(event) {
        forwardClick(event, isDisabled(), emit);
    }

    function menuClick(event) {
        if (isDisabled()) {
            event.preventDefault();

            return;
        }

        const menuOpen = !store.get().menuOpen;

        store.set({ menuOpen });
        emit(menuOpen ? 'menu-open' : 'menu-close');
    }

    function closeMenu() {
        if (store.get().menuOpen) {
            store.set({ menuOpen: false });
            emit('menu-close');
        }
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy() {}, actionClick, menuClick, closeMenu };
}
