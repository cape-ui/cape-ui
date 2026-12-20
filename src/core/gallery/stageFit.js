import { ambientAxis, ambientStyle, cropsToFrame } from './ambient.js';
import { isEmbed, isVideo, playerFrame, playerRatio, stillOf } from './media.js';

export function stageFit(fit, size, ratio) {
    if (fit === 'cover') {
        return 'cover';
    }

    return fit === 'ambient' && size && cropsToFrame(size, ratio) ? 'cover' : 'contain';
}

export function stageAmbient(fit, image, size, ratio) {
    const edge = stillOf(image);
    const fromFrame = !edge && isVideo(image);

    if (fit !== 'ambient' || !image || !(edge || fromFrame) || !size || cropsToFrame(size, ratio)) {
        return null;
    }

    return { axis: ambientAxis(size, ratio), style: ambientStyle(size, ratio, edge), fromFrame };
}

export function playerSize(image) {
    return { width: playerRatio(image), height: 1 };
}

export function stagePlayer(fit, image, ratio) {
    if (!isEmbed(image)) {
        return null;
    }

    return playerFrame(stageFit(fit, playerSize(image), ratio) === 'cover' ? ratio : playerRatio(image));
}
