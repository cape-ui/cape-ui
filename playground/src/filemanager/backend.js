const VOLUME = { key: 'shared', name: 'Shared', canWrite: true };
const NOW = '2026-12-01T09:00:00+00:00';

const WHITE_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><rect width="1600" height="1000" fill="#ffffff"/></svg>')}`;

let nextId = 100;

let folders = [
    { id: 1, parentId: null, name: 'Contracts' },
    { id: 2, parentId: null, name: 'Photos' },
    { id: 3, parentId: 1, name: '2026' },
];

let files = [
    { id: 11, folderId: null, name: 'readme.txt', mimeType: 'text/plain', size: 1200, notes: null, comments: [] },
    { id: 12, folderId: 1, name: 'offer.pdf', mimeType: 'application/pdf', size: 482113, notes: null, comments: [] },
    { id: 13, folderId: 1, name: 'terms.pdf', mimeType: 'application/pdf', size: 90211, notes: null, comments: [] },
    { id: 14, folderId: 3, name: 'signed.pdf', mimeType: 'application/pdf', size: 120000, notes: null, comments: [] },
    { id: 15, folderId: 2, name: 'snowfield.svg', mimeType: 'image/svg+xml', size: 2048, src: WHITE_PICTURE, notes: null, comments: [] },
];

let trash = { folders: [], files: [] };

const present = {
    folder: (folder) => ({
        type: 'folder',
        id: folder.id,
        name: folder.name,
        itemCount: folders.filter((child) => child.parentId === folder.id).length + files.filter((file) => file.folderId === folder.id).length,
        owner: 'Marina Tide',
        ownerAvatar: null,
        createdAt: NOW,
        updatedAt: NOW,
    }),
    file: (file) => ({
        type: 'file',
        id: file.id,
        name: file.name,
        extension: file.name.split('.').pop().toUpperCase(),
        mimeType: file.mimeType,
        size: file.size,
        isImage: file.mimeType.startsWith('image/'),
        isPdf: file.mimeType === 'application/pdf',
        width: null,
        height: null,
        takenAt: null,
        camera: null,
        thumbnailUrl: file.src ?? null,
        url: file.src ?? `/files/${file.id}/content`,
        downloadUrl: `/files/${file.id}/content?download=1`,
        commentCount: file.comments.length,
        owner: 'Marina Tide',
        ownerAvatar: null,
        createdAt: NOW,
        updatedAt: NOW,
    }),
    detail: (file) => ({ ...present.file(file), notes: file.notes, folderId: file.folderId, uploadedBy: 'Marina Tide', comments: file.comments }),
};

function pathTo(folderId) {
    const steps = [];

    for (let folder = folders.find((entry) => entry.id === folderId); folder; folder = folders.find((entry) => entry.id === folder.parentId)) {
        steps.unshift({ id: folder.id, name: folder.name });
    }

    return steps;
}

function flattened(parentId = null, depth = 0) {
    return folders
        .filter((folder) => folder.parentId === parentId)
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((folder) => [{ id: folder.id, parentId: folder.parentId, name: folder.name, depth }, ...flattened(folder.id, depth + 1)]);
}

export function tree() {
    return [{ ...VOLUME, trashCount: trash.folders.length + trash.files.length, folders: flattened() }];
}

export function contentsOf(folderId = null) {
    return {
        volume: VOLUME.key,
        canWrite: true,
        folderId,
        path: pathTo(folderId),
        folders: folders.filter((folder) => folder.parentId === folderId).map(present.folder),
        files: files.filter((file) => file.folderId === folderId).map(present.file),
        view: { mode: 'list', tileSize: 160, sortBy: 'name', sortDirection: 'asc' },
    };
}

function freeName(parentId) {
    const taken = new Set(folders.filter((folder) => folder.parentId === parentId).map((folder) => folder.name));

    for (let count = 1; ; count++) {
        const name = count === 1 ? 'New folder' : `New folder ${count}`;

        if (!taken.has(name)) {
            return name;
        }
    }
}

function refuse(message) {
    const error = new Error(message);
    error.status = 422;
    error.payload = { message, errors: { name: [message] } };

    throw error;
}

const idOf = (url) => Number(url.match(/\/(\d+)(?:\/|$)/)?.[1]);

const reads = {
    '/fm/contents': (params) => contentsOf(params.folder ? Number(params.folder) : null),
    '/fm/folders': () => ({ volumes: tree() }),
    '/fm/search': (params) => {
        const term = String(params.q).toLowerCase();
        const located = (entry, parentId) => ({ ...entry, parentId, path: pathTo(parentId).map((step) => step.name) });

        return {
            folders: folders.filter((folder) => folder.name.toLowerCase().includes(term)).map((folder) => located(present.folder(folder), folder.parentId)),
            files: files.filter((file) => file.name.toLowerCase().includes(term)).map((file) => located(present.file(file), file.folderId)),
            contentFiles: [],
        };
    },
    '/fm/trash': () => ({
        entries: [
            ...trash.folders.map((folder) => ({ type: 'folder', id: folder.id, name: folder.name, extension: null, size: null, originalPath: [], deletedAt: NOW, deletedBy: 'Marina Tide', deletedByAvatar: null })),
            ...trash.files.map((file) => ({ type: 'file', id: file.id, name: file.name, extension: file.name.split('.').pop().toUpperCase(), size: file.size, originalPath: [], deletedAt: NOW, deletedBy: 'Marina Tide', deletedByAvatar: null })),
        ],
        retentionDays: 30,
    }),
};

function write(url, method, body) {
    if (url === '/fm/folders' && method === 'POST') {
        const folder = { id: nextId++, parentId: body.parent_id ?? null, name: body.name ?? freeName(body.parent_id ?? null) };
        folders.push(folder);

        return { folder: present.folder(folder) };
    }

    if (url.startsWith('/fm/folders/') && method === 'PUT') {
        const folder = folders.find((entry) => entry.id === idOf(url));

        if (folders.some((entry) => entry !== folder && entry.parentId === folder.parentId && entry.name === body.name)) {
            refuse('A folder with this name already exists here.');
        }

        folder.name = body.name;

        return { folder: present.folder(folder) };
    }

    if (url === '/fm/items' && method === 'DELETE') {
        trash.folders.push(...folders.filter((folder) => body.folders.includes(folder.id)));
        trash.files.push(...files.filter((file) => body.files.includes(file.id)));
        folders = folders.filter((folder) => !body.folders.includes(folder.id));
        files = files.filter((file) => !body.files.includes(file.id));

        return { trashed: body.folders.length + body.files.length };
    }

    if (url === '/fm/trash/restore') {
        folders.push(...trash.folders.filter((folder) => body.folders.includes(folder.id)));
        files.push(...trash.files.filter((file) => body.files.includes(file.id)));
        trash = { folders: trash.folders.filter((folder) => !body.folders.includes(folder.id)), files: trash.files.filter((file) => !body.files.includes(file.id)) };

        return { restored: body.folders.length + body.files.length };
    }

    if (url === '/fm/files' && method === 'POST') {
        const uploads = body.getAll('files[]');
        const folderId = body.get('folder_id') ? Number(body.get('folder_id')) : null;

        uploads.forEach((upload) => files.push({ id: nextId++, folderId, name: upload.name, mimeType: upload.type || 'text/plain', size: upload.size, notes: null, comments: [] }));

        return { uploaded: uploads.length };
    }

    if (url === '/fm/items/copy') {
        const copies = files
            .filter((file) => body.files.includes(file.id))
            .map((file) => ({ ...file, id: nextId++, folderId: body.target_id ?? null, comments: [] }));

        files.push(...copies);

        return { copied: copies.length, copies: { folders: [], files: copies.map((file) => file.id) } };
    }

    if (url === '/fm/trash/items' && method === 'DELETE') {
        trash = { folders: trash.folders.filter((folder) => !body.folders.includes(folder.id)), files: trash.files.filter((file) => !body.files.includes(file.id)) };

        return { deleted: body.folders.length + body.files.length };
    }

    if (url === '/fm/trash' && method === 'DELETE') {
        const deleted = trash.folders.length + trash.files.length;
        trash = { folders: [], files: [] };

        return { deleted };
    }

    if (url === '/fm/items/estimate') {
        return { files: body.files.length, bytes: 0, remote: false };
    }

    if (url === '/fm/items/move') {
        const origins = [
            ...folders.filter((folder) => body.folders.includes(folder.id)).map((folder) => ({ type: 'folder', id: folder.id, volume: VOLUME.key, folderId: folder.parentId })),
            ...files.filter((file) => body.files.includes(file.id)).map((file) => ({ type: 'file', id: file.id, volume: VOLUME.key, folderId: file.folderId })),
        ];

        folders.forEach((folder) => body.folders.includes(folder.id) && (folder.parentId = body.target_id ?? null));
        files.forEach((file) => body.files.includes(file.id) && (file.folderId = body.target_id ?? null));

        return { moved: origins.length, origins };
    }

    if (url.endsWith('/comments') && method === 'POST') {
        const file = files.find((entry) => entry.id === idOf(url));
        file.comments.push({ id: nextId++, body: body.body, author: 'Marina Tide', authorAvatar: null, createdAt: NOW, canDelete: true });

        return { file: present.detail(file) };
    }

    if (url.startsWith('/fm/files/') && method === 'PUT') {
        const file = files.find((entry) => entry.id === idOf(url));

        if (body.name && files.some((other) => other !== file && other.folderId === file.folderId && other.name === body.name.trim())) {
            throw { payload: { message: 'That name is already taken' } };
        }

        Object.assign(file, body);

        return { file: present.detail(file) };
    }

    return { saved: true };
}

export const ENDPOINTS = {
    contents: '/fm/contents',
    search: '/fm/search',
    view: '/fm/view',
    preferences: '/fm/preferences',
    folders: '/fm/folders',
    foldersStore: '/fm/folders',
    foldersStoreWithItems: '/fm/folders/with-items',
    foldersRename: '/fm/folders/__ID__',
    itemsMove: '/fm/items/move',
    itemsCopy: '/fm/items/copy',
    itemsEstimate: '/fm/items/estimate',
    itemsDestroy: '/fm/items',
    itemsZip: '/fm/items/zip',
    trash: '/fm/trash',
    trashRestore: '/fm/trash/restore',
    trashPurge: '/fm/trash/items',
    trashEmpty: '/fm/trash',
    filesStore: '/fm/files',
    filesShow: '/fm/files/__ID__',
    filesUpdate: '/fm/files/__ID__',
    commentsStore: '/fm/files/__ID__/comments',
    commentsDestroy: '/fm/comments/__ID__',
};

/**
 * A backend written for this page alone: it answers the file manager's contract from memory,
 * the way any server of the application's choosing would.
 */
export function createMemoryBackend() {
    const requests = [];

    return {
        requests,
        async get(url, { params = {} } = {}) {
            requests.push({ method: 'GET', url, params: { ...params } });

            if (url === '/fm/folders' && window.foldersFail) {
                throw new Error('The folders could not be loaded');
            }

            if (url === '/fm/trash' && window.trashFails) {
                throw new Error('The trash could not be loaded');
            }

            const answer = reads[url] ?? (() => ({ file: present.detail(files.find((file) => file.id === idOf(url))) }));

            return { data: { data: answer(params) } };
        },
        async send(url, method, body = {}) {
            requests.push({ method, url, body: body instanceof FormData ? { form: [...body.keys()] } : body });

            return { data: { data: write(url.split('?')[0], method, body) } };
        },
    };
}
