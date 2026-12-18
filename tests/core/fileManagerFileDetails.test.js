import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFileDetails, isNotesDirty, selectedFile } from '../../src/core/filemanager/fileDetails.js';

const ENDPOINTS = { filesShow: '/harbour/files/__ID__', filesUpdate: '/harbour/files/__ID__', commentsStore: '/harbour/files/__ID__/comments', commentsDestroy: '/harbour/comments/__ID__' };
const CHART = { type: 'file', id: 31, name: 'chart.pdf', size: 2048 };

function panel(items = [CHART]) {
    const settings = { items, endpoints: ENDPOINTS };
    const record = { id: 31, name: 'chart.pdf', notes: null, comments: [] };
    const requests = [];
    const reports = [];
    let failing = false;
    const answer = () => (failing ? Promise.reject({ payload: { message: 'The quay is closed.' } }) : Promise.resolve({ data: { data: { file: { ...record, comments: [...record.comments] } } } }));
    const http = {
        get: (url) => (requests.push(['GET', url]), answer()),
        send: (url, method, body) => {
            requests.push([method, url, body]);

            if (method === 'PUT') {
                record.notes = body.notes;
            } else if (method === 'POST') {
                record.comments.push({ id: 9, body: body.body });
            } else {
                record.comments = [];
            }

            return answer();
        },
    };
    const details = createFileDetails({ read: () => settings, emit: (name, payload) => reports.push([name, payload.code ?? payload.id]), http });

    return { details, settings, requests, reports, fail: () => { failing = true; } };
}

const key = (name, modifiers = {}) => ({ key: name, metaKey: false, ctrlKey: false, ...modifiers, prevented: false, preventDefault() { this.prevented = true; }, target: { blurred: false, blur() { this.blurred = true; } } });

test('only a single selected file has details', () => {
    assert.equal(selectedFile([CHART]), CHART);
    assert.equal(selectedFile([CHART, CHART]), null);
    assert.equal(selectedFile([{ type: 'folder', id: 1 }]), null);
    assert.equal(isNotesDirty(null, 'x'), false);
    assert.equal(isNotesDirty({ notes: null }, ''), false);
    assert.equal(isNotesDirty({ notes: 'Dry dock' }, 'Dry dock on Monday'), true);
});

test('loads the selected file and reports it as changed', async () => {
    const { details, requests, reports } = panel();

    await details.load(31);

    assert.deepEqual(requests, [['GET', '/harbour/files/31']]);
    assert.equal(details.view().detail.id, 31);
    assert.equal(details.view().file, CHART);
    assert.equal(details.view().totalSize, 2048);
    assert.deepEqual(reports, [['changed', 31]]);
});

test('an answer for a file that is no longer selected is dropped', async () => {
    const { details, settings } = panel();
    const loading = details.load(31);

    settings.items = [];
    await loading;
    assert.equal(details.view().detail, null);

    await details.load(undefined);
    assert.equal(details.view().detail, null);
});

test('notes are saved only when they differ, and Escape puts them back', async () => {
    const { details, requests } = panel();
    await details.load(31);

    await details.saveNotes();
    assert.equal(requests.length, 1);

    details.setNotes('Dry dock on Monday');
    const escape = key('Escape');
    details.notesKey(escape);
    assert.equal(details.view().notes, '');
    assert.equal(escape.target.blurred, true);

    details.setNotes('Dry dock on Tuesday');
    await details.saveNotes();
    assert.deepEqual(requests.at(-1), ['PUT', '/harbour/files/31', { notes: 'Dry dock on Tuesday' }]);
    assert.equal(details.view().detail.notes, 'Dry dock on Tuesday');
    assert.equal(details.view().savingNotes, false);
});

test('a comment is sent with the modifier and Enter, and the field emptied', async () => {
    const { details, requests } = panel();
    await details.load(31);

    await details.sendComment();
    assert.equal(requests.length, 1);

    details.setComment('Seen at low tide.');
    const enter = key('Enter', { ctrlKey: true });
    details.commentKey(enter);
    assert.equal(enter.prevented, true);
    await new Promise((resolve) => setTimeout(resolve, 0));

    assert.deepEqual(requests.at(-1), ['POST', '/harbour/files/31/comments', { body: 'Seen at low tide.' }]);
    assert.equal(details.view().comment, '');
    assert.equal(details.view().detail.comments.length, 1);

    await details.deleteComment({ id: 9 });
    assert.deepEqual(requests.at(-1), ['DELETE', '/harbour/comments/9', undefined]);
    assert.equal(details.view().detail.comments.length, 0);
});

test('a refusal is reported with the server\'s own words', async () => {
    const reports = [];
    const details = createFileDetails({ read: () => ({ items: [CHART], endpoints: ENDPOINTS }), emit: (name, payload) => reports.push([name, payload.code, payload.detail]), http: { get: () => Promise.reject({ payload: { message: 'The quay is closed.' } }) } });

    await details.load(31);

    assert.deepEqual(reports, [['toast', 'fileNotLoaded', 'The quay is closed.']]);
});
