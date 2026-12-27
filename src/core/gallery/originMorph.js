const IMAGE_RADIUS = 8;

export const UNCLIPPED = `inset(0px 0px 0px 0px round ${IMAGE_RADIUS}px)`;

/**
 * The transform and clip that lay a picture standing at `target` exactly over `rect`, the place
 * it grows out of and returns into. A picture fills its place, cropped, unless `rect.fit` is
 * `contain`: then it stands whole in the middle of it.
 *
 * @param {{left: number, top: number, width: number, height: number, fit?: 'cover'|'contain'}|null|undefined} rect
 * @param {{left: number, top: number, width: number, height: number}|null} target
 * @param {number} radius the corner radius of the place
 */
export function originMorph(rect, target, radius) {
    if (!rect || !target || target.width === 0 || rect.width === 0) {
        return null;
    }

    const fitting = rect.fit === 'contain' ? Math.min : Math.max;
    const scale = fitting(rect.width / target.width, rect.height / target.height);
    const dx = rect.left + rect.width / 2 - (target.left + target.width / 2);
    const dy = rect.top + rect.height / 2 - (target.top + target.height / 2);
    const cropX = Math.max(0, (target.width - rect.width / scale) / 2);
    const cropY = Math.max(0, (target.height - rect.height / scale) / 2);
    const bar = Math.max(0, (rect.width - target.width * scale) / 2, (rect.height - target.height * scale) / 2);

    return {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
        clip: `inset(${cropY}px ${cropX}px ${cropY}px ${cropX}px round ${Math.max(0, radius - bar) / scale}px)`,
    };
}

export function layoutRect(image) {
    const { transform, transition } = image.style;
    image.style.transition = 'none';
    image.style.transform = 'none';
    const rect = image.getBoundingClientRect();
    image.style.transform = transform;
    image.style.transition = transition;

    return rect;
}
