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
import tr from '@douyinfe/semi-ui/lib/es/locale/source/tr_TR';
import nl from '@douyinfe/semi-ui/lib/es/locale/source/nl_NL';
import ru from '@douyinfe/semi-ui/lib/es/locale/source/ru_RU';
import sv from '@douyinfe/semi-ui/lib/es/locale/source/sv_SE';
import pl from '@douyinfe/semi-ui/lib/es/locale/source/pl_PL';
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
import turkish from './extended/tr.json';
import dutch from './extended/nl.json';
import russian from './extended/ru.json';
import swedish from './extended/sv.json';
import polish from './extended/pl.json';
import europeanPortuguese from './extended/pt-PT.json';
import danish from './extended/da.json';
import norwegianNynorsk from './extended/nn.json';
import serbian from './extended/sr.json';
import hungarian from './extended/hu.json';
import { semiOverrides } from './semi-overrides';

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
  tr: { ...tr, ...turkish },
  nl: { ...nl, ...dutch },
  ru: { ...ru, ...russian },
  sv: { ...sv, ...swedish },
  pl: { ...pl, ...polish },
  'pt-PT': { ...ptBR, ...semiOverrides['pt-PT'], ...europeanPortuguese },
  da: { ...en, ...semiOverrides.da, ...danish },
  nn: { ...en, ...semiOverrides.nn, ...norwegianNynorsk },
  sr: { ...en, ...semiOverrides.sr, ...serbian },
  hu: { ...en, ...semiOverrides.hu, ...hungarian },
} satisfies Record<Language, object>;
