import { ambientAxis, ambientStyle, cropsToFrame } from './ambient.js';
import { isPlayable } from './media.js';

export function stageFit(fit, size, ratio) {
    if (fit === 'cover') {
        return 'cover';
    }

    return fit === 'ambient' && size && cropsToFrame(size, ratio) ? 'cover' : 'contain';
}

export function stageAmbient(fit, image, size, ratio) {
    if (fit !== 'ambient' || !image || isPlayable(image) || !size || cropsToFrame(size, ratio)) {
        return null;
    }

    return { axis: ambientAxis(size, ratio), style: ambientStyle(size, ratio, image.src) };
}
