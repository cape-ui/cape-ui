/**
 * A request client that keeps saved views in memory, the way the datagrid contract describes
 * them: POST stores a view, PATCH changes one, DELETE removes one, and every answer carries
 * the complete list.
 *
 * @param {{ delay?: number, profiles?: Array<object> }} [options]
 */
export function createViewsClient({ delay = 350, profiles: saved = [] } = {}) {
    let profiles = [...saved];
    let nextRef = profiles.length + 1;

    function write(url, method, body) {
        const ref = url.split('/').pop();

        if (method === 'POST') {
            const profile = { ref: `view-${nextRef++}`, name: body.name, is_default: false, payload: body.payload };
            profiles = [...profiles, profile];

            return { profiles, profile };
        }

        if (method === 'DELETE') {
            profiles = profiles.filter((profile) => profile.ref !== ref);

            return { profiles };
        }

        profiles = profiles.map((profile) => {
            if (profile.ref === ref) {
                return { ...profile, ...body };
            }

            return body.is_default ? { ...profile, is_default: false } : profile;
        });

        return { profiles, profile: profiles.find((profile) => profile.ref === ref) };
    }

    return {
        send: (url, method, body = {}) => new Promise((resolve) => setTimeout(() => resolve({ data: { data: write(url, method, body) } }), delay)),
    };
}
