import { lockPageScroll, unlockPageScroll } from '../behaviour/scrollLock.js';

export function createScrollHold() {
    let holds = false;

    return function holdPageScroll(hold) {
        if (hold === holds) {
            return;
        }

        holds = hold;
        hold ? lockPageScroll() : unlockPageScroll();
    };
}
