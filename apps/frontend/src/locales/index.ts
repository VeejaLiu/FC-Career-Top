import en from '@douyinfe/semi-ui/lib/es/locale/source/en_GB';
import zh from '@douyinfe/semi-ui/lib/es/locale/source/zh_CN';
import zhTW from '@douyinfe/semi-ui/lib/es/locale/source/zh_TW';
import es from '@douyinfe/semi-ui/lib/es/locale/source/es';
import ptBR from '@douyinfe/semi-ui/lib/es/locale/source/pt_BR';
import fr from '@douyinfe/semi-ui/lib/es/locale/source/fr';
import de from '@douyinfe/semi-ui/lib/es/locale/source/de';
import it from '@douyinfe/semi-ui/lib/es/locale/source/it';
import ja from '@douyinfe/semi-ui/lib/es/locale/source/ja_JP';
import ko from '@douyinfe/semi-ui/lib/es/locale/source/ko_KR';
import type { Language } from '../common/language';
import english from './en_GB';
import simplifiedChinese from './zh_CN';
import traditionalChinese from './zh_TW';
import spanish from './es';
import brazilianPortuguese from './pt_BR';
import french from './fr_FR';
import german from './de_DE';
import italian from './it';
import japanese from './ja_JP';
import korean from './ko_KR';

export const appLocales = {
  en: { ...en, ...english },
  zh: { ...zh, ...simplifiedChinese },
  'zh-TW': { ...zhTW, ...traditionalChinese },
  es: { ...es, ...spanish },
  'pt-BR': { ...ptBR, ...brazilianPortuguese },
  fr: { ...fr, ...french },
  de: { ...de, ...german },
  it: { ...it, ...italian },
  ja: { ...ja, ...japanese },
  ko: { ...ko, ...korean },
} satisfies Record<Language, object>;
