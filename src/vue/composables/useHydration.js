import { getCurrentInstance } from 'vue';

export const inBrowser = typeof window !== 'undefined';

export function isHydrating() {
    return !!getCurrentInstance()?.vnode.el;
}
