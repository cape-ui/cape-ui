import { toPayload } from './items.js';

const DOWNLOAD_GAP = 400;

export function zipUrl(endpoint, items) {
    const params = new URLSearchParams();
    const payload = toPayload(items);
    payload.folders.forEach((id) => params.append('folders[]', id));
    payload.files.forEach((id) => params.append('files[]', id));

    return `${endpoint}?${params}`;
}

function downloadFile(file) {
    const link = document.createElement('a');
    link.href = file.downloadUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

export function downloadEach(items) {
    items.filter((item) => item.type === 'file').forEach((file, index) => {
        setTimeout(() => downloadFile(file), index * DOWNLOAD_GAP);
    });
}

export function downloadZip(endpoint, items) {
    window.location.href = zipUrl(endpoint, items);
}
