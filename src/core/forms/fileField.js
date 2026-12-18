import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

const KILOBYTE = 1024;
const MEGABYTE = KILOBYTE * KILOBYTE;

export function formatBytes(bytes) {
    if (!bytes && bytes !== 0) {
        return '';
    }

    if (bytes < KILOBYTE) {
        return `${bytes} B`;
    }

    if (bytes < MEGABYTE) {
        return `${(bytes / KILOBYTE).toFixed(0)} KB`;
    }

    return `${(bytes / MEGABYTE).toFixed(1)} MB`;
}

export function listFiles(value) {
    if (!value) {
        return [];
    }

    if (typeof FileList !== 'undefined' && value instanceof FileList) {
        return Array.from(value);
    }

    return Array.isArray(value) ? value : [value];
}

export function createFileField({ read, emit, elements = {} }) {
    /*
     * Callers that only listen to @change would otherwise lose the chip because
     * modelValue stays null on their side. Cache the last selection locally so
     * the picked file is always visible until the caller explicitly clears it.
     */
    const store = createStore({ dragging: false, internal: null });

    function files() {
        return listFiles(read().modelValue ?? store.get().internal);
    }

    function view() {
        const { dragging } = store.get();
        const shown = files();

        return { dragging, files: shown, state: dragging ? 'dragging' : (shown.length ? 'filled' : 'empty') };
    }

    function publish(value) {
        store.set({ internal: value });
        emit('update:modelValue', value);
        emit('change', value);
    }

    function emitFiles(chosen) {
        if (!chosen || chosen.length === 0) {
            publish(null);

            return;
        }

        publish(read().multiple ? chosen : chosen[0]);
    }

    function select(event) {
        emitFiles(event.target.files);
    }

    function drop(event) {
        store.set({ dragging: false });

        if (read().disabled) {
            return;
        }

        const dropped = event.dataTransfer?.files;

        if (dropped && dropped.length > 0) {
            emitFiles(dropped);
        }
    }

    function dragOver(event) {
        event.preventDefault();

        if (read().disabled) {
            return;
        }

        store.set({ dragging: true });
    }

    function dragLeave() {
        store.set({ dragging: false });
    }

    function openPicker() {
        if (read().disabled) {
            return;
        }

        elements.input?.()?.click();
    }

    function removeAt(index, event) {
        event?.stopPropagation();

        const kept = files().filter((_, at) => at !== index);

        if (!read().multiple) {
            emitFiles(null);

            return;
        }

        const transfer = new DataTransfer();

        kept.forEach((file) => transfer.items.add(file));
        emitFiles(transfer.files);
    }

    function modelChanged(value, before) {
        if (value !== null || before === null) {
            return;
        }

        store.set({ internal: null });

        const input = elements.input?.();

        if (input) {
            input.value = '';
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().modelValue, modelChanged);

    return { view, subscribe: store.subscribe, destroy() {}, observed: reactions.observed, sync: reactions.sync, select, drop, dragOver, dragLeave, openPicker, removeAt };
}
