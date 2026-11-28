import type { SiteLocale } from './index';
import en from './editorial/en.json';
import zhCN from './editorial/zh-CN.json';
import zhTW from './editorial/zh-TW.json';
import es from './editorial/es.json';
import ptBR from './editorial/pt-BR.json';
import fr from './editorial/fr.json';
import de from './editorial/de.json';
import it from './editorial/it.json';
import ja from './editorial/ja.json';
import ko from './editorial/ko.json';
import da from './editorial/da.json';
import hu from './editorial/hu.json';
import nl from './editorial/nl.json';
import nn from './editorial/nn.json';
import pl from './editorial/pl.json';
import ptPT from './editorial/pt-PT.json';
import ru from './editorial/ru.json';
import sr from './editorial/sr.json';
import sv from './editorial/sv.json';
import tr from './editorial/tr.json';

const messages = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  es,
  'pt-BR': ptBR,
  fr,
  de,
  it,
  ja,
  ko,
  da,
  hu,
  nl,
  nn,
  pl,
  'pt-PT': ptPT,
  ru,
  sr,
  sv,
  tr,
} satisfies Record<SiteLocale, typeof en>;

export function editorialCopy(locale: SiteLocale) {
  return messages[locale];
}

export function editorialMeta(
  locale: SiteLocale,
  path: '/change-logs' | '/posts'
) {
  const copy = editorialCopy(locale);
  return path === '/change-logs'
    ? { title: copy.changesTitle, description: copy.changesDescription }
    : { title: copy.postsTitle, description: copy.postsDescription };
}
