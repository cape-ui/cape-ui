import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';
import { firstError } from './errors.js';
import { totalSize, withId } from './items.js';

export function selectedFile(items) {
    const single = items.length === 1 ? items[0] : null;

    return single?.type === 'file' ? single : null;
}

export function isNotesDirty(detail, notes) {
    return detail !== null && (notes ?? '') !== (detail.notes ?? '');
}

/**
 * The details column: the selected file in detail, its notes and its comments.
 *
 * `read` returns `items` and `endpoints`. `emit('changed', file)` reports a file as the server now has it,
 * `emit('toast', { level, code, detail })` what the person should be told.
 *
 * @param {{read: () => object, emit: (name: string, payload: object) => void, http: {get: Function, send: Function}}} host
 */
export function createFileDetails({ read, emit, http }) {
    const store = createStore({ detail: null, notes: '', savingNotes: false, comment: '', sendingComment: false });

    const failed = (code, error) => emit('toast', { level: 'danger', code, detail: firstError(error, null) });

    function view() {
        const state = store.get();
        const { items } = read();

        return {
            ...state,
            single: items.length === 1 ? items[0] : null,
            file: selectedFile(items),
            totalSize: totalSize(items),
        };
    }

    function apply(fresh) {
        store.set({ detail: fresh });
        store.set({ notes: fresh.notes ?? '' });
        emit('changed', fresh);
    }

    async function load(id) {
        store.set({ comment: '' });

        if (!id) {
            store.set({ detail: null });

            return;
        }

        if (store.get().detail?.id !== id) {
            store.set({ detail: null });
        }

        try {
            const { data } = await http.get(withId(read().endpoints.filesShow, id));

            if (selectedFile(read().items)?.id === id) {
                apply(data.data.file);
            }
        } catch (error) {
            failed('fileNotLoaded', error);
        }
    }

    async function saveNotes() {
        const { detail, notes } = store.get();

        if (!isNotesDirty(detail, notes)) {
            return;
        }

        store.set({ savingNotes: true });

        try {
            const { data } = await http.send(withId(read().endpoints.filesUpdate, detail.id), 'PUT', { notes: notes || null });
            apply(data.data.file);
        } catch (error) {
            failed('notesNotSaved', error);
        } finally {
            store.set({ savingNotes: false });
        }
    }

    async function sendComment() {
        const { detail, comment } = store.get();

        if (!comment.trim()) {
            return;
        }

        store.set({ sendingComment: true });

        try {
            const { data } = await http.send(withId(read().endpoints.commentsStore, detail.id), 'POST', { body: comment });
            apply(data.data.file);
            store.set({ comment: '' });
        } catch (error) {
            failed('commentNotAdded', error);
        } finally {
            store.set({ sendingComment: false });
        }
    }

    async function deleteComment(entry) {
        try {
            const { data } = await http.send(withId(read().endpoints.commentsDestroy, entry.id), 'DELETE');
            apply(data.data.file);
        } catch (error) {
            failed('commentNotDeleted', error);
        }
    }

    function notesKey(event) {
        if (event.key === 'Escape') {
            store.set({ notes: store.get().detail?.notes ?? '' });
            event.target.blur();
        } else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            event.target.blur();
        }
    }

    function commentKey(event) {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            sendComment();
        }
    }

    const reactions = createReactions();

    reactions.onSetting([() => selectedFile(read().items)?.id, () => read().version], ([id]) => load(id), { immediate: true });

    return {
        view,
        subscribe: store.subscribe,
        destroy: () => {},
        observed: reactions.observed,
        sync: reactions.sync,
        load,
        saveNotes,
        sendComment,
        deleteComment,
        notesKey,
        commentKey,
        setNotes: (notes) => store.set({ notes }),
        setComment: (comment) => store.set({ comment }),
    };
}
