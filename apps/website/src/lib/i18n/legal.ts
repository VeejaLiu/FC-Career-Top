import type { SiteLocale } from './index';
import da from './legal/da.json';
import de from './legal/de.json';
import en from './legal/en.json';
import es from './legal/es.json';
import fr from './legal/fr.json';
import hu from './legal/hu.json';
import it from './legal/it.json';
import ja from './legal/ja.json';
import ko from './legal/ko.json';
import nl from './legal/nl.json';
import nn from './legal/nn.json';
import pl from './legal/pl.json';
import ptBR from './legal/pt-BR.json';
import ptPT from './legal/pt-PT.json';
import ru from './legal/ru.json';
import sr from './legal/sr.json';
import sv from './legal/sv.json';
import tr from './legal/tr.json';
import zhCN from './legal/zh-CN.json';
import zhTW from './legal/zh-TW.json';

const legalTranslations = {
  da,
  de,
  en,
  es,
  fr,
  hu,
  it,
  ja,
  ko,
  nl,
  nn,
  pl,
  'pt-BR': ptBR,
  'pt-PT': ptPT,
  ru,
  sr,
  sv,
  tr,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
} satisfies Record<SiteLocale, typeof en>;

export function legalPageCopy(locale: SiteLocale) {
  return legalTranslations[locale];
}
