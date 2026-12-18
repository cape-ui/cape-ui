import * as Cape from 'cape-ui/elements';
import { HeroiconPicker, NamedHeroicon } from 'cape-ui/vue/heroicons';
import { WysiwygEditor } from 'cape-ui/vue/wysiwyg';
import '../style.css';

Cape.include({ HeroiconPicker, NamedHeroicon, WysiwygEditor });
Cape.configure({ theme: { badge: { colors: { harbour: '#0ea5e9' } } } });

window.Cape = Cape;
