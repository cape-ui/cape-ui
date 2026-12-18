import './cdn.css';
import { introduceToBrowserTailwind } from '../css/browserTailwind.js';
import { HeroiconPicker, NamedHeroicon } from '../vue/heroicons.js';
import { WysiwygEditor } from '../vue/wysiwyg.js';
import { include } from './index.js';

introduceToBrowserTailwind();
include({ HeroiconPicker, NamedHeroicon, WysiwygEditor });

export * from './index.js';
