import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { USAGE } from '../src/core/usage/index.js';

const AGENTS = fileURLToPath(new URL('../AGENTS.md', import.meta.url));
const BLOCK = /( *)<!-- usage:(\w+)\.(\w+) -->\n[\s\S]*?\1<!-- \/usage -->/g;

export function usageLines(section, axis, indent = '') {
    const lines = USAGE[section]?.[axis];

    if (!lines) {
        throw new Error(`No usage lines for ${section}.${axis}`);
    }

    return Object.entries(lines).map(([value, line]) => `${indent}- \`${value}\`: ${line}`);
}

export function withUsage(text) {
    return text.replace(BLOCK, (_, indent, section, axis) => [`${indent}<!-- usage:${section}.${axis} -->`, ...usageLines(section, axis, indent), `${indent}<!-- /usage -->`].join('\n'));
}

export function agentsGuide() {
    return readFileSync(AGENTS, 'utf8');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    writeFileSync(AGENTS, withUsage(agentsGuide()));
}
