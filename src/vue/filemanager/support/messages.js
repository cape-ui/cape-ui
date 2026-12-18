import { formatFileSize } from '../../../core/format/localised.js';

export function createMessages(t) {
    const countLabel = ({ count, name }) => (count === 1 ? (name ?? t('1 item')) : t(':count items', { count }));

    const toasts = {
        searchFailed: () => t('Could not search'),
        folderNotLoaded: () => t('Could not load the folder'),
        viewNotSaved: () => t('Could not save the view'),
        paneWidthNotSaved: () => t('Could not save the column width'),
        folderNotCreated: () => t('Could not create the folder'),
        notRenamed: ({ name }) => t('Could not rename :name', { name }),
        undone: () => t('Undone'),
        notUndone: () => t('Could not undo'),
        notMoved: () => t('Could not move the items'),
        notCopied: () => t('Could not copy the items'),
        notTrashed: () => t('Could not move the items to the trash'),
        notUploaded: () => t('Could not upload the files'),
        uploaded: ({ count, folder }) => (folder ? t(':count files uploaded into :folder', { count, folder }) : t(':count files uploaded', { count })),
        readOnly: ({ drive }) => t(':drive is read-only', { drive }),
        otherDrive: () => t('To move items to another drive, copy them and use “Move here” there.'),
        copied: ({ count, name }) => (count === 1 ? t(':name copied', { name }) : t(':count items copied', { count })),
    };

    const notices = {
        renamed: ({ name }) => t('Renamed to :name', { name }),
        moved: (params) => t(':items moved to :place', { items: countLabel(params), place: params.place }),
        copied: (params) => t(':items copied to :place', { items: countLabel(params), place: params.place }),
        trashed: (params) => t(':items moved to trash', { items: countLabel(params) }),
    };

    const questions = {
        cloudCost: ({ count, bytes }) => ({
            title: t('This may cause high cloud costs'),
            message: t('This copies :count files (:size) on cloud storage, one by one. Your storage provider charges for every operation and the transfer, which can get expensive quickly.', { count, size: formatFileSize(bytes) }),
            confirmLabel: t('Continue anyway'),
            cancelLabel: t('Cancel'),
            variant: 'danger',
        }),
    };

    return {
        toast: ({ code, params, detail }) => detail ?? toasts[code](params),
        notice: ({ code, params }) => notices[code](params),
        question: (code, params) => questions[code](params),
        renameError: (failure) => (failure ? (failure.detail ?? toasts.notRenamed(failure)) : ''),
        moveError: (failure) => (failure ? (failure.detail ?? toasts.notMoved()) : ''),
    };
}
