import { inject, provide } from 'vue';
import { httpClient } from '../../core/http/client.js';

export const HTTP_CLIENT_KEY = Symbol.for('cape-ui.http-client');

/**
 * Hand the components the client their requests go through — see `createHttpClient` for its
 * shape. Without one they use the library's plain fetch client.
 *
 * @param {{ get: Function, send: Function }} client
 */
export function provideHttpClient(client) {
    provide(HTTP_CLIENT_KEY, client);
}

/**
 * @returns {{ get: Function, send: Function }}
 */
export function useHttpClient() {
    return inject(HTTP_CLIENT_KEY, httpClient);
}
