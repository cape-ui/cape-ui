export const itemKey = (item) => `${item.type}-${item.id}`;

export const withId = (url, id) => url.replace('__ID__', id);

export function toPayload(items) {
    return {
        folders: items.filter((item) => item.type === 'folder').map((item) => item.id),
        files: items.filter((item) => item.type === 'file').map((item) => item.id),
    };
}

export function fileIcon(item) {
    if (item.type === 'folder') {
        return 'cape:outline:folder';
    }

    if (item.isImage) {
        return 'cape:outline:photo';
    }

    return item.isPdf ? 'cape:outline:document-text' : 'cape:outline:document';
}

export function totalSize(items) {
    return items.reduce((sum, item) => sum + (item.type === 'file' ? item.size : 0), 0);
}

export function allFoldersOf(volumes) {
    return volumes.flatMap((volume) => volume.folders.map((folder) => ({ ...folder, volume: volume.key })));
}
