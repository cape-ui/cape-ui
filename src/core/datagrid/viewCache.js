// Enough for the tabs and pages a user flips between; more would only weigh on the device store.
const VIEWS_LIMIT = 6;

export function createViewCache(entries = [], limit = VIEWS_LIMIT) {
    const views = new Map(entries);

    function remember(key, view) {
        views.delete(key);
        views.set(key, view);

        while (views.size > limit) {
            views.delete(views.keys().next().value);
        }
    }

    return { get: (key) => views.get(key), remember, entries: () => [...views.entries()] };
}
