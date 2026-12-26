/** Every colour a mail uses, as `[light, dark]`. `(neutral-900)` is a token of theme.css, `(danger-500 15%)` the same, translucent. */
export const ROLES = {
    page: ['background-color:(neutral-100)', 'background-color:(neutral-950)'],
    surface: ['background-color:#ffffff;border:1px solid (neutral-200)', 'background-color:(neutral-900);border-color:rgba(255,255,255,.1)'],
    inset: ['background-color:(neutral-50)', 'background-color:rgba(255,255,255,.05)'],
    band: ['background-color:(neutral-100)', 'background-color:rgba(255,255,255,.07)'],
    line: ['border-top:1px solid (neutral-200)', 'border-color:rgba(255,255,255,.1)'],

    ink: ['color:(neutral-900)', 'color:(neutral-100)'],
    body: ['color:(neutral-700)', 'color:(neutral-300)'],
    soft: ['color:(neutral-600)', 'color:(neutral-400)'],
    muted: ['color:(neutral-500)', 'color:(neutral-400)'],

    'figure-neutral': ['color:(neutral-900)', 'color:(neutral-100)'],
    'figure-info': ['color:(info-600)', 'color:(info-400)'],
    'figure-success': ['color:(success-700)', 'color:(success-400)'],
    'figure-warning': ['color:(warning-700)', 'color:(warning-400)'],
    'figure-danger': ['color:(danger-600)', 'color:(danger-400)'],

    'badge-neutral': ['background-color:(neutral-100);color:(neutral-600)', 'background-color:(neutral-800);color:(neutral-300)'],
    'badge-info': ['background-color:(info-50);color:(info-700)', 'background-color:(info-500 15%);color:(info-300)'],
    'badge-success': ['background-color:(success-50);color:(success-700)', 'background-color:(success-500 15%);color:(success-300)'],
    'badge-warning': ['background-color:(warning-50);color:(warning-700)', 'background-color:(warning-500 15%);color:(warning-300)'],
    'badge-danger': ['background-color:(danger-50);color:(danger-700)', 'background-color:(danger-500 15%);color:(danger-300)'],
};

export const VARIANTS = ['neutral', 'info', 'success', 'warning', 'danger'];
