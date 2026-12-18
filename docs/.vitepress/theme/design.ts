import { ref } from 'vue';

export const STORAGE_KEY = 'cape-docs-design';

export const RADIUS_LEVELS = [
    { value: 'sharp', label: 'Sharp', className: 'radius-sharp' },
    { value: 'compact', label: 'Compact', className: 'radius-compact' },
    { value: 'rounded', label: 'Rounded', className: 'radius-rounded' },
    { value: 'pill', label: 'Pill', className: 'radius-pill' },
];

export const ACCENTS = [
    { value: 'teal', label: 'Teal', color: '#0d9488' },
    { value: 'emerald', label: 'Emerald', color: '#059669' },
    { value: 'green', label: 'Green', color: '#16a34a' },
    { value: 'lime', label: 'Lime', color: '#65a30d' },
    { value: 'amber', label: 'Amber', color: '#d97706' },
    { value: 'orange', label: 'Orange', color: '#ea580c' },
    { value: 'red', label: 'Red', color: '#dc2626' },
    { value: 'rose', label: 'Rose', color: '#e11d48' },
    { value: 'pink', label: 'Pink', color: '#db2777' },
    { value: 'violet', label: 'Violet', color: '#7c3aed' },
    { value: 'indigo', label: 'Indigo', color: '#4f46e5' },
    { value: 'blue', label: 'Blue', color: '#2563eb' },
    { value: 'sky', label: 'Sky', color: '#0284c7' },
    { value: 'black', label: 'Black', color: '#171717', colorDark: '#e5e5e5' },
];

export const radius = ref('rounded');
export const accent = ref('teal');

export function readDesign() {
    try {
        const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');

        if (RADIUS_LEVELS.some((level) => level.value === stored.radius)) {
            radius.value = stored.radius;
        }

        if (ACCENTS.some((entry) => entry.value === stored.accent)) {
            accent.value = stored.accent;
        }
    } catch {
        window.localStorage.removeItem(STORAGE_KEY);
    }
}

export function applyDesign() {
    const root = document.documentElement;

    RADIUS_LEVELS.forEach((level) => root.classList.toggle(level.className, level.value === radius.value));
    root.dataset.accent = accent.value;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ radius: radius.value, accent: accent.value }));
}

/** Runs in the document head, so a stored design is on the page before the first paint. */
export const DESIGN_HEAD_SCRIPT = `(()=>{try{const d=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}');const r=document.documentElement;if(/^(sharp|compact|rounded|pill)$/.test(d.radius))r.classList.add('radius-'+d.radius);if(/^[a-z]+$/.test(d.accent))r.dataset.accent=d.accent}catch{}})()`;
