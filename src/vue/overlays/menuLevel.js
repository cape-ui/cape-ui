import { inject, provide } from 'vue';

export { createMenuLevel } from '../../core/overlays/menuLevel.js';

const MENU_LEVEL_KEY = Symbol('cape-ui.menu-level');

export function provideMenuLevel(level) {
    provide(MENU_LEVEL_KEY, level);
}

export function useMenuLevel() {
    return inject(MENU_LEVEL_KEY, null);
}
