const SORT_LABELS = {
    name: (t) => t('Sort by name'),
    owner: (t) => t('Sort by owner'),
    modified: (t) => t('Sort by date modified'),
    added: (t) => t('Sort by date added'),
    size: (t) => t('Sort by size'),
};

const LINES = {
    paste: (t, { count }) => ({ label: count === 1 ? t('Paste 1 item') : t('Paste :count items', { count }), icon: 'cape:outline:clipboard-document' }),
    moveHere: (t, { count }) => ({ label: count === 1 ? t('Move 1 item here') : t('Move :count items here', { count }), icon: 'cape:outline:arrows-right-left' }),
    open: (t) => ({ label: t('Open'), icon: 'cape:outline:folder-open' }),
    openInTab: (t) => ({ label: t('Open in new tab'), icon: 'cape:outline:square-2-stack' }),
    preview: (t) => ({ label: t('Preview'), icon: 'cape:outline:eye' }),
    download: (t) => ({ label: t('Download'), icon: 'cape:outline:arrow-down-tray' }),
    downloadZip: (t) => ({ label: t('Download as ZIP'), icon: 'cape:outline:archive-box-arrow-down' }),
    downloadEach: (t, { count }) => ({ label: t('Download :count files individually', { count }), icon: 'cape:outline:arrow-down-tray' }),
    details: (t) => ({ label: t('Details'), icon: 'cape:outline:information-circle' }),
    copy: (t) => ({ label: t('Copy'), icon: 'cape:outline:document-duplicate' }),
    rename: (t) => ({ label: t('Rename'), icon: 'cape:outline:pencil-square' }),
    moveTo: (t) => ({ label: t('Move to…'), icon: 'cape:outline:arrows-right-left' }),
    newFolderWithItems: (t, { count }) => ({ label: count === 1 ? t('New folder with 1 item') : t('New folder with :count items', { count }), icon: 'cape:outline:folder-plus' }),
    trash: (t) => ({ label: t('Move to trash'), icon: 'cape:outline:trash', variant: 'danger' }),
    newFolder: (t) => ({ label: t('New folder'), icon: 'cape:outline:folder-plus' }),
    uploadFiles: (t) => ({ label: t('Upload files…'), icon: 'cape:outline:arrow-up-tray' }),
    uploadFolder: (t) => ({ label: t('Upload folder…'), icon: 'cape:outline:folder-arrow-down' }),
    newTab: (t) => ({ label: t('New tab'), icon: 'cape:outline:square-2-stack' }),
    viewList: (t) => ({ label: t('View as list') }),
    viewGrid: (t) => ({ label: t('View as thumbnails') }),
    sort: (t, { column }) => ({ label: SORT_LABELS[column](t) }),
};

export function labelEntries(t, entries) {
    return entries.map((entry) => (entry.divider ? entry : { ...entry, ...LINES[entry.name](t, entry) }));
}
