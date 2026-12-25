import templates from './templates.json' with { type: 'json' };
import { createBlocks } from './blocks.js';

export const { document, header, heading, text, columns, statTile, image, card, badge, codeBlock, compactList, html } = createBlocks(templates);
