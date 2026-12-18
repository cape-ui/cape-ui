import { isMac } from '../behaviour/platform.js';

export const MOD = isMac ? '⌘' : 'Ctrl+';
export const ALT = isMac ? '⌥' : 'Alt+';

export const KEYS = {
    open: `${MOD}↓`,
    enclosing: `${MOD}↑`,
    quickLook: 'Space',
    rename: 'Enter',
    remove: isMac ? '⌘⌫' : 'Delete',
    undo: `${MOD}Z`,
    selectAll: `${MOD}A`,
    newFolder: isMac ? '⌘⇧N' : 'Ctrl+Shift+N',
    newFolderFallback: `${MOD}${ALT}N`,
    newFolderWithItems: isMac ? '⌃⌘N' : 'Ctrl+Alt+Shift+N',
    upload: `${MOD}${ALT}U`,
    newTab: `${ALT}T`,
    closeTab: `${ALT}W`,
    copy: `${MOD}C`,
    paste: `${MOD}V`,
    moveHere: `${MOD}${ALT}V`,
    list: `${ALT}1`,
    grid: `${ALT}2`,
    search: '/',
    help: '?',
};

export function isTyping(event) {
    const target = event.target;

    return typeof HTMLElement !== 'undefined' && target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
}

export const hasMod = (event) => (isMac ? event.metaKey : event.ctrlKey);

const act = (name, detail = {}) => ({ name, prevent: true, ...detail });

/**
 * Which action a key press on the page stands for, or `null` when it is not a shortcut.
 *
 * @param {KeyboardEvent} event
 * @param {{canWrite: boolean, hasTextSelection: boolean, selectedCount: number, hasSingleFile: boolean, mac?: boolean}} state
 * @returns {{name: string, prevent: boolean, moving?: boolean, mode?: string, key?: string, extend?: boolean, character?: string}|null}
 */
export function shortcutFor(event, { canWrite, hasTextSelection, selectedCount, hasSingleFile, mac = isMac }) {
    const mod = mac ? event.metaKey : event.ctrlKey;

    if (mod && !event.shiftKey && !event.altKey && event.code === 'KeyZ') {
        return act('undo');
    }

    const newFolderWithItems = mac ? event.metaKey && event.ctrlKey && event.code === 'KeyN' : event.ctrlKey && event.altKey && event.shiftKey && event.code === 'KeyN';

    if (event.altKey && !mod && event.code === 'KeyT') {
        return act('newTab');
    }

    if (event.altKey && !mod && event.code === 'KeyW') {
        return act('closeTab');
    }

    if (mod && event.code === 'KeyC' && !event.altKey && !event.shiftKey && !hasTextSelection) {
        return act('copy');
    } else if (mod && event.code === 'KeyV') {
        return act('paste', { moving: event.altKey });
    } else if (!canWrite && (newFolderWithItems || (mod && event.code === 'KeyN') || (mod && event.altKey && event.code === 'KeyU') || (mod && event.key === 'Backspace') || event.key === 'Delete' || event.key === 'Enter')) {
        return null;
    } else if (newFolderWithItems) {
        return act('newFolderWithItems');
    } else if (mod && (event.shiftKey || event.altKey) && event.code === 'KeyN') {
        return act('newFolder');
    } else if (mod && event.altKey && event.code === 'KeyU') {
        return act('upload');
    } else if (event.altKey && !mod && (event.code === 'Digit1' || event.code === 'Digit2')) {
        return act('mode', { mode: event.code === 'Digit1' ? 'list' : 'grid' });
    } else if (mod && event.code === 'KeyA') {
        return act('selectAll');
    } else if (mod && event.key === 'ArrowDown') {
        return act('open');
    } else if (mod && event.key === 'ArrowUp') {
        return act('enclosing');
    } else if ((mod && event.key === 'Backspace') || event.key === 'Delete') {
        return act('remove');
    } else if (mod || event.altKey) {
        return null;
    } else if (event.key.startsWith('Arrow')) {
        return act('move', { key: event.key, extend: event.shiftKey });
    } else if (event.key === 'Enter' && selectedCount === 1) {
        return act('rename');
    } else if (event.key === ' ' && hasSingleFile) {
        return act('quickLook');
    } else if (event.key === 'Escape') {
        return { name: 'clearSelection', prevent: false };
    } else if (event.key === '/') {
        return act('search');
    } else if (event.key === '?') {
        return act('help');
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
        return { name: 'jump', prevent: false, character: event.key };
    }

    return null;
}

const CONTROLS = 'button, a[href], [role="button"], [role="tab"]';

// Enter and Space belong to a control reached with the keyboard, not to what is selected in the list.
function pressesControl(event) {
    return (event.key === 'Enter' || event.key === ' ') && Boolean(event.target.closest?.(CONTROLS)?.matches(':focus-visible'));
}

export function createShortcuts(ctx) {
    const { store, read, elements } = ctx;

    function isElsewhere() {
        return read().embedded && !ctx.isWorkedIn() && !elements.root?.()?.contains(document.activeElement);
    }

    function isSuspended() {
        const { trashVolume, menu, helpOpen, moving, renamingKey, treeRenamingId } = store.get();

        return Boolean(trashVolume || menu || helpOpen || moving.length || renamingKey || treeRenamingId);
    }

    function quickLookKey(event) {
        if (event.key === ' ') {
            event.preventDefault();
            store.set({ quickLookOpen: false });
        } else if (event.key.startsWith('Arrow')) {
            event.preventDefault();
            ctx.moveSelection(event.key, false);
        }
    }

    function run(shortcut) {
        const chosen = ctx.selectedItems();
        const { contents } = store.get();
        const actions = {
            undo: () => ctx.undoLast(),
            newTab: () => ctx.openTab(),
            closeTab: () => ctx.closeTab(ctx.activeTab()),
            copy: () => ctx.copyToClipboard(chosen),
            paste: () => ctx.paste(contents.folderId, contents.volume, { moving: shortcut.moving }),
            newFolderWithItems: () => ctx.createFolderWithItems(chosen),
            newFolder: () => ctx.createFolder(),
            upload: () => ctx.chooseUpload(),
            mode: () => ctx.setMode(shortcut.mode),
            selectAll: () => ctx.selectAll(),
            open: () => chosen.length === 1 && ctx.openItem(chosen[0]),
            enclosing: () => ctx.openEnclosing(),
            remove: () => ctx.remove(chosen),
            move: () => ctx.moveSelection(shortcut.key, shortcut.extend),
            rename: () => ctx.startRename(chosen[0]),
            quickLook: () => store.set({ quickLookOpen: true }),
            clearSelection: () => ctx.clearSelection(),
            search: () => elements.search?.()?.focus(),
            help: () => store.set({ helpOpen: true }),
            jump: () => ctx.jumpToName(shortcut.character),
        };

        actions[shortcut.name]();
    }

    function keydown(event) {
        if (isElsewhere() || isSuspended()) {
            return;
        }

        if (store.get().quickLookOpen) {
            quickLookKey(event);

            return;
        }

        if (isTyping(event) || pressesControl(event) || document.querySelector('[role="dialog"]')) {
            return;
        }

        const shortcut = shortcutFor(event, {
            canWrite: store.get().contents.canWrite,
            hasTextSelection: Boolean(window.getSelection()?.toString()),
            selectedCount: ctx.selectedItems().length,
            hasSingleFile: Boolean(ctx.singleFile()),
        });

        if (!shortcut) {
            return;
        }

        if (shortcut.prevent) {
            event.preventDefault();
        }

        run(shortcut);
    }

    return { keydown };
}
