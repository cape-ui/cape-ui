import templates from './templates.json' with { type: 'json' };
import { createBlocks } from './blocks.js';

export const { document, header, heading, text, columns, statTile, statList, image, card, badge, codeBlock, compactList, listGroup, listEntry, html } = createBlocks(templates);
