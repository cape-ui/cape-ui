import { inject, provide } from 'vue';

export const NAVIGATOR_KEY = Symbol.for('cape-ui.navigator');

function loadPage(url) {
    window.location.href = url;
}

/**
 * Hand the components the way this application moves to another address — its router's
 * `push`, say. Without one they load the page.
 *
 * @param {(url: string) => void} navigate
 */
export function provideNavigator(navigate) {
    provide(NAVIGATOR_KEY, navigate);
}

/**
 * @returns {(url: string) => void}
 */
export function useNavigator() {
    return inject(NAVIGATOR_KEY, loadPage);
}
