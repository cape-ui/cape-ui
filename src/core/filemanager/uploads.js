import { fromFileInput } from './droppedFiles.js';

const UPLOAD_BATCH = 20;

export function uploadBatches(entries, size = UPLOAD_BATCH) {
    const batches = [];

    for (let start = 0; start < entries.length; start += size) {
        batches.push(entries.slice(start, start + size));
    }

    return batches;
}

export function uploadForm(batch, volume, folderId) {
    const form = new FormData();

    batch.forEach(({ file, path }) => {
        form.append('files[]', file);
        form.append('paths[]', path);
    });

    form.append('volume', volume);

    if (folderId) {
        form.append('folder_id', folderId);
    }

    return form;
}

export function createUploads(ctx) {
    const { store, read, http, elements } = ctx;

    let uploadTargetId;

    function chooseUpload(targetId = store.get().contents.folderId) {
        uploadTargetId = targetId;
        elements.fileInput().click();
    }

    function chooseFolderUpload(targetId = store.get().contents.folderId) {
        uploadTargetId = targetId;
        elements.folderInput().click();
    }

    function filesChosen(event) {
        const { contents } = store.get();

        upload(fromFileInput(event.target.files ?? []), uploadTargetId === undefined ? contents.folderId : uploadTargetId, contents.volume);
        uploadTargetId = undefined;
        event.target.value = '';
    }

    function reportUploaded(count, targetId, targetVolume) {
        const { contents } = store.get();
        const isHere = targetId === contents.folderId && targetVolume === contents.volume;
        const folder = isHere ? null : (ctx.allFolders().find((candidate) => candidate.id === targetId)?.name ?? ctx.volumeName(targetVolume));

        ctx.toast('success', 'uploaded', { count, folder });
    }

    async function upload(entries, targetId, targetVolume = ctx.volumeOf(targetId)) {
        if (!entries.length) {
            return;
        }

        let done = 0;

        store.set({ uploading: true, uploadProgress: { done, total: entries.length } });

        try {
            for (const batch of uploadBatches(entries)) {
                await http.send(read().endpoints.filesStore, 'POST', uploadForm(batch, targetVolume, targetId));
                done += batch.length;
                store.set({ uploadProgress: { done, total: entries.length } });
            }

            reportUploaded(entries.length, targetId, targetVolume);
        } catch (error) {
            ctx.toast('danger', 'notUploaded', {}, error);
        } finally {
            store.set({ uploading: false, uploadProgress: null });
            await ctx.refresh();
        }
    }

    return { chooseUpload, chooseFolderUpload, filesChosen, upload };
}
