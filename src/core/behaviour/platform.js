// `userAgentData` is left out: where the user agent is overridden it names the system of that user agent, while `platform` keeps naming the one whose keyboard is in use.
const APPLE = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');

export const isMac = APPLE;

/** What to call the command modifier in shortcut hints. */
export const modifierKey = APPLE ? 'Cmd' : 'Ctrl';
