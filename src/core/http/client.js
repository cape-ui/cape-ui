/**
 * The library's own request client, built on fetch.
 *
 * Every component that talks to a server does it through a client of this shape, so an
 * application decides in one place how its requests are made — which headers they carry, how
 * they are authenticated — and hands that client over instead:
 *
 *     get(url, { params, signal })   resolves to { data }
 *     send(url, method, body, { keepalive })   resolves to { data }
 *
 * `send` posts a `FormData` body as it is and everything else as JSON.
 *
 * Both reject on a response outside 2xx with an error carrying `status` and, where the server
 * answered in JSON, `payload`.
 *
 * @param {{ headers?: Record<string, string> | (() => Record<string, string>), credentials?: RequestCredentials }} [options]
 */
export function createHttpClient(options = {}) {
    const { headers = {}, credentials = 'same-origin' } = options;

    function ownHeaders() {
        return typeof headers === 'function' ? headers() : headers;
    }

    function buildUrl(url, params = {}) {
        const query = new URLSearchParams();

        for (const [key, value] of Object.entries(params)) {
            if (value === null || value === undefined) {
                continue;
            }

            query.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
        }

        const qs = query.toString();

        return qs ? `${url}${url.includes('?') ? '&' : '?'}${qs}` : url;
    }

    // fetch only rejects on network failure, so a 403 would otherwise read as data.
    async function read(url, response) {
        if (!response.ok) {
            const error = new Error(`Request to ${url} failed with status ${response.status}`);
            error.status = response.status;
            error.response = response;
            error.payload = await response.json().catch(() => null);

            throw error;
        }

        return { data: response.status === 204 ? null : await response.json() };
    }

    async function get(url, config = {}) {
        const response = await fetch(buildUrl(url, config.params), {
            method: 'GET',
            credentials,
            signal: config.signal,
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...ownHeaders(),
            },
        });

        return read(url, response);
    }

    async function send(url, method, body = {}, config = {}) {
        const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

        const response = await fetch(url, {
            method,
            credentials,
            keepalive: config.keepalive ?? false,
            headers: {
                Accept: 'application/json',
                ...(isForm ? {} : { 'Content-Type': 'application/json' }),
                'X-Requested-With': 'XMLHttpRequest',
                ...ownHeaders(),
            },
            body: isForm ? body : JSON.stringify(body),
        });

        return read(url, response);
    }

    return { get, send };
}

export const httpClient = createHttpClient();
