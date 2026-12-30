// A browser opens six connections to a server of the older kind; the picture on the stage needs one of its own.
const AT_ONCE = 3;
const KEPT = 300;
const WIDTH = 192;
const HEIGHT = 128;
// The page breathes between two pictures it has to unpack itself.
const PAUSE = 60;

/*
 * Unpacking a large picture takes 25 to 50 ms, and on the page it would hold up every movement meanwhile. The worker
 * does it beside the page and hands back a copy that covers a thumbnail on a screen with two pixels per point. It is
 * kept as text, so an application needs no setup of its bundler for it.
 */
const WORKER = `
const read = (src, cache) => fetch(src, { cache, priority: 'low' });
onmessage = async ({ data: { id, src, foreign } }) => {
    let reached = false;
    try {
        // The page may have kept the answer to an <img>, which lacks the permission to read it; a fresh one can carry it.
        const response = await read(src, 'force-cache').catch((error) => { if (foreign) return read(src, 'reload'); throw error; });
        reached = true;
        if (!response.ok) throw new Error(response.status);
        const picture = await createImageBitmap(await response.blob());
        const scale = Math.min(1, Math.max(${WIDTH} / picture.width, ${HEIGHT} / picture.height));
        const canvas = new OffscreenCanvas(Math.max(1, Math.round(picture.width * scale)), Math.max(1, Math.round(picture.height * scale)));
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(picture, 0, 0, canvas.width, canvas.height);
        picture.close();
        const copy = canvas.transferToImageBitmap();
        postMessage({ id, copy, reached }, [copy]);
    } catch {
        postMessage({ id, copy: null, reached });
    }
};`;

const copies = new Map();
const making = new Map();
const answers = new Map();
const waiting = [];
// Whether another server lets the page read its pictures, by its origin: a promise while the first one is tried.
const servers = new Map();
let worker = null;
let refused = false;
let running = 0;
let lastId = 0;
let lastDrawing = Promise.resolve();

/** The part of a picture that fills a frame of another shape, taken from its middle. */
export function coveringArea(source, frame) {
    const scale = Math.min(source.width / frame.width, source.height / frame.height);
    const width = frame.width * scale;
    const height = frame.height * scale;

    return [(source.width - width) / 2, (source.height - height) / 2, width, height];
}

export function smallCopyOf(src) {
    return copies.get(src) ?? null;
}

function originOf(src) {
    try {
        const { origin, protocol } = new URL(src, window.location.href);

        return protocol === 'data:' ? null : origin;
    } catch {
        return null;
    }
}

/** Whether the worker may make the copy: any server counts as open until it has refused once. */
export function isReadable(src) {
    if (refused || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof window === 'undefined') {
        return false;
    }

    const origin = originOf(src);

    return origin !== null && servers.get(origin) !== false;
}

// A page may forbid workers by its security policy; the page then makes every copy itself.
function refuse() {
    refused = true;
    answers.forEach((answer) => answer({ copy: null, reached: true }));
    answers.clear();
}

function startWorker() {
    const address = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));

    try {
        worker = new Worker(address);
        worker.onerror = refuse;
        worker.onmessage = ({ data: { id, copy, reached } }) => {
            answers.get(id)?.({ copy, reached });
            answers.delete(id);
        };
    } catch {
        refuse();
    }
}

function askWorker(src, foreign) {
    return new Promise((resolve) => {
        const id = ++lastId;

        answers.set(id, resolve);
        worker ?? startWorker();
        worker?.postMessage({ id, src: new URL(src, window.location.href).href, foreign });
    });
}

// The browser reports every refusal in its console, so a server is asked with one picture and the others wait for its answer.
async function reduceBeside(src) {
    const origin = originOf(src);

    if (origin === window.location.origin) {
        return (await askWorker(src, false)).copy;
    }

    if (!servers.has(origin)) {
        const first = askWorker(src, true);

        servers.set(origin, first.then(({ reached }) => reached));
        servers.set(origin, (await first).reached);

        return (await first).copy;
    }

    return (await servers.get(origin)) ? (await askWorker(src, true)).copy : null;
}

function drawSmall(image) {
    const width = image.naturalWidth || WIDTH;
    const height = image.naturalHeight || HEIGHT;
    const scale = Math.min(1, Math.max(WIDTH / width, HEIGHT / height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) });
    const context = canvas.getContext('2d');

    if (!context) {
        return null;
    }

    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return canvas;
}

// A picture from a server that refuses to be read may still be drawn, and a drawing (SVG) cannot be unpacked by a worker.
function reduceOnPage(src) {
    if (typeof Image === 'undefined') {
        return Promise.resolve(null);
    }

    return new Promise((resolve) => {
        const image = new Image();

        image.fetchPriority = 'low';
        image.onerror = () => resolve(null);
        image.onload = () => {
            lastDrawing = lastDrawing.then(() => new Promise((rested) => setTimeout(rested, PAUSE))).then(() => resolve(drawSmall(image)));
        };
        image.src = src;
    });
}

async function reduce(src) {
    return (isReadable(src) ? await reduceBeside(src) : null) ?? reduceOnPage(src);
}

function keep(src, copy) {
    copies.set(src, copy);

    if (copies.size > KEPT) {
        copies.delete(copies.keys().next().value);
    }
}

function make(src) {
    if (!making.has(src)) {
        making.set(src, reduce(src).then((copy) => {
            making.delete(src);

            if (copy) {
                keep(src, copy);
            }

            return copy;
        }));
    }

    return making.get(src);
}

function next() {
    while (running < AT_ONCE && waiting.length > 0) {
        const { src, wanted, resolve } = waiting.shift();

        if (copies.has(src) || !wanted()) {
            resolve(smallCopyOf(src));
            continue;
        }

        running++;
        make(src).then((copy) => {
            running--;
            resolve(copy);
            next();
        });
    }
}

/**
 * A small copy of a picture, a few at a time and each picture once. The full picture is let go as soon as the copy
 * is drawn, so a long strip never holds its originals. `wanted` is asked when its turn comes: a picture nobody
 * looks at any more is not loaded. `urgent` goes before everything waiting. Without a copy the answer is `null`.
 *
 * @param {string} src
 * @param {{wanted?: () => boolean, urgent?: boolean}} options
 * @returns {Promise<ImageBitmap|HTMLCanvasElement|null>}
 */
export function requestSmallCopy(src, { wanted = () => true, urgent = false } = {}) {
    return new Promise((resolve) => {
        waiting[urgent ? 'unshift' : 'push']({ src, wanted, resolve });
        next();
    });
}
