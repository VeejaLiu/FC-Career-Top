import type { SiteLocale } from './index';
import de from './legal/de.json';
import en from './legal/en.json';
import es from './legal/es.json';
import fr from './legal/fr.json';
import it from './legal/it.json';
import ja from './legal/ja.json';
import ko from './legal/ko.json';
import ptBR from './legal/pt-BR.json';
import zhCN from './legal/zh-CN.json';
import zhTW from './legal/zh-TW.json';

const legalTranslations = {
  de,
  en,
  es,
  fr,
  it,
  ja,
  ko,
  'pt-BR': ptBR,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
} satisfies Record<SiteLocale, typeof en>;

export function legalPageCopy(locale: SiteLocale) {
  return legalTranslations[locale];
}
