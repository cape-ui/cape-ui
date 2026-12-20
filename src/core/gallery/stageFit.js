import { ambientAxis, ambientStyle, cropsToFrame } from './ambient.js';
import { isPlayable } from './media.js';

export function stageFit(fit, sample, ratio) {
    if (fit === 'cover') {
        return 'cover';
    }

    return fit === 'ambient' && sample && cropsToFrame(sample, ratio) ? 'cover' : 'contain';
}

export function stageAmbient(fit, image, sample, ratio) {
    if (fit !== 'ambient' || !image || isPlayable(image) || !sample || cropsToFrame(sample, ratio)) {
        return null;
    }

    return { axis: ambientAxis(sample, ratio), style: ambientStyle(sample, ratio) };
}
