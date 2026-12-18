import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createViewProfiles, narrowPayload, refusalMessage, samePayload } from '../../src/core/datagrid/viewProfiles.js';
import { canSaveProfile, createViewProfileMenu } from '../../src/core/datagrid/viewProfileMenu.js';

const DEFAULTS = { q: '', harbour: '', sort: 'name', cols: 'name,berth', view: '' };

const NIGHT_BERTHS = { ref: 'v1', name: 'Night berths', payload: { harbour: 'north' } };
const SPRING_TIDES = { ref: 'v2', name: 'Spring tides', payload: { sort: 'tide' }, is_default: true };

function mount(overrides = {}) {
    const state = { ...DEFAULTS };
    const applied = [];
    const sent = [];
    const errors = [];
    const http = {
        async send(url, method, body) {
            sent.push({ url, method, body });

            if (overrides.refuse) {
                throw { payload: { errors: { name: ['That name is taken'] } } };
            }

            const profile = { ref: 'v9', name: body?.name ?? 'Night berths', payload: body?.payload ?? {} };

            return { data: { data: { profile, profiles: method === 'DELETE' ? [SPRING_TIDES] : [NIGHT_BERTHS, SPRING_TIDES, profile] } } };
        },
    };
    const views = createViewProfiles({
        state,
        defaults: DEFAULTS,
        keys: ['q', 'harbour', 'sort', 'cols'],
        storeUrl: '/views',
        profileUrl: '/views/__REF__',
        initial: [NIGHT_BERTHS, SPRING_TIDES],
        apply: (payload, options) => applied.push([payload, options]),
        onError: (message) => errors.push(message),
        http,
        ...overrides.options,
    });

    return { views, state, applied, sent, errors };
}

test('a payload holds only what differs from the defaults', () => {
    assert.deepEqual(narrowPayload({ ...DEFAULTS, harbour: 'north' }, ['q', 'harbour'], DEFAULTS), { harbour: 'north' });
    assert.equal(samePayload({ page: 2 }, { page: '2' }), true);
    assert.equal(samePayload({ page: 2 }, {}), false);
});

test('opening a view writes it over the defaults and marks it active', () => {
    const { views, state, applied } = mount();

    state.q = 'heron';
    views.open(NIGHT_BERTHS);

    assert.deepEqual([state.q, state.harbour, state.view], ['', 'north', 'v1']);
    assert.equal(views.active().name, 'Night berths');
    assert.equal(views.active().owned, true);
    assert.equal(views.changed(), false);
    assert.deepEqual(applied, [[{ harbour: 'north' }, {}]]);

    state.sort = 'berth';
    assert.equal(views.changed(), true);

    views.reset();
    assert.deepEqual([state.harbour, state.sort, state.view], ['', 'name', '']);
    assert.equal(views.active(), null);
});

test('dirty compares against the plain view where one is named', () => {
    const { views, state } = mount({ options: { plain: { cols: 'name' } } });

    assert.equal(views.dirty(), true);

    state.cols = 'name';
    assert.equal(views.dirty(), false);
});

test('saving posts the narrowed state and activates the answer', async () => {
    const { views, state, sent } = mount();

    state.harbour = 'south';

    const pending = views.save('South quay');

    assert.equal(views.view().busy, true);
    await pending;

    assert.deepEqual(sent, [{ url: '/views', method: 'POST', body: { name: 'South quay', payload: { harbour: 'south' } } }]);
    assert.equal(state.view, 'v9');
    assert.equal(views.view().profiles.length, 3);
    assert.equal(views.view().busy, false);
});

test('writes go to the address of the active view, and only to one of the person\'s own', async () => {
    const { views, sent } = mount();

    await views.rename('Nobody');
    assert.equal(sent.length, 0);

    views.open(NIGHT_BERTHS);
    await views.rename('Late berths');
    await views.setDefault(1);
    await views.replace();

    assert.deepEqual(sent.map((request) => [request.url, request.method]), [['/views/v1', 'PATCH'], ['/views/v1', 'PATCH'], ['/views/v1', 'PATCH']]);
    assert.deepEqual(sent[0].body, { name: 'Late berths' });
    assert.deepEqual(sent[1].body, { is_default: true });
    assert.deepEqual(sent[2].body, { payload: { harbour: 'north' } });
});

test('removing drops the active view and clears the reference', async () => {
    const { views, state } = mount();

    assert.equal(await views.remove(), false);

    views.open(NIGHT_BERTHS);
    assert.equal(await views.remove(), true);
    assert.equal(state.view, '');
    assert.deepEqual(views.view().profiles, [SPRING_TIDES]);
});

test('a refused write reports the first message and changes nothing', async () => {
    const { views, state, errors } = mount({ refuse: true });

    await views.save('Night berths');

    assert.deepEqual(errors, ['That name is taken']);
    assert.equal(state.view, '');
    assert.equal(refusalMessage({ payload: { message: 'Harbour closed' } }), 'Harbour closed');
    assert.equal(refusalMessage(new Error('offline')), '');
});

test('the default view opens on arrival without a history step, unless one is named', () => {
    const { views, state, applied } = mount();

    assert.equal(views.openDefault(), SPRING_TIDES);
    assert.equal(state.sort, 'tide');
    assert.deepEqual(applied[0][1], { push: false });
    assert.equal(views.openDefault(), null);
});

test('a view shared by link is active without being owned', () => {
    const shared = { ref: 'x4', name: 'Harbour master', payload: {}, owned: false };
    const { views, state } = mount({ options: { shared } });

    state.view = 'x4';

    assert.equal(views.active().owned, false);
    assert.equal(canSaveProfile({ active: views.active(), changed: false, dirty: false }), true);
});

function mountMenu(settings = { active: null, changed: false, dirty: true }) {
    const emitted = [];
    const focused = [];
    const menu = createViewProfileMenu({
        read: () => settings,
        emit: (name, payload) => emitted.push([name, payload]),
        elements: { nameInput: () => ({ focus: () => focused.push('name') }) },
        afterRender: (callback) => callback(),
    });

    return { menu, emitted, focused };
}

test('saving asks for a name, focuses the field and reports the trimmed name', () => {
    const { menu, emitted, focused } = mountMenu();

    menu.setOpen(true);
    menu.askSave();
    assert.equal(menu.view().naming, true);
    assert.deepEqual(focused, ['name']);

    menu.confirmName();
    assert.deepEqual(emitted, []);

    menu.setDraft('  Winter moorings ');
    menu.confirmName();

    assert.deepEqual(emitted, [['save', 'Winter moorings']]);
    assert.equal(menu.view().open, false);
    assert.equal(menu.view().naming, false);
});

test('renaming starts from the active name', () => {
    const { menu, emitted } = mountMenu({ active: { ...NIGHT_BERTHS, owned: true }, changed: false, dirty: false });

    menu.askRename();
    assert.equal(menu.view().draft, 'Night berths');
    assert.equal(menu.view().renaming, true);
    assert.equal(menu.view().canSave, false);

    menu.confirmName();
    assert.deepEqual(emitted, [['rename', 'Night berths']]);
});

test('opening or closing the menu leaves the naming step, picking a view closes it', () => {
    const { menu, emitted } = mountMenu();

    menu.setOpen(true);
    menu.askSave();
    menu.setOpen(false);
    assert.equal(menu.view().naming, false);

    menu.setOpen(true);
    menu.pick(NIGHT_BERTHS);
    assert.deepEqual(emitted, [['apply', NIGHT_BERTHS]]);
    assert.equal(menu.view().open, false);
});
