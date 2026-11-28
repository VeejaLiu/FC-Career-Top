import type { Metadata } from 'next';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import de from './de.json';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import it from './it.json';
import ja from './ja.json';
import ko from './ko.json';
import ptBR from './pt-BR.json';
import zhCN from './zh-CN.json';
import zhTW from './zh-TW.json';

type Messages = Record<keyof typeof en, string>;

const localeSettings = {
  en: { name: 'English', slug: '', icon: '/languages/english.png', openGraph: 'en_US', messages: en },
  es: { name: 'Español', slug: 'es', icon: '/languages/spain.png', openGraph: 'es_ES', messages: es },
  'zh-CN': {
    name: '简体中文',
    slug: 'zh-cn',
    icon: '/languages/chinese.png', openGraph: 'zh_CN',
    messages: zhCN,
  },
  'zh-TW': {
    name: '繁體中文',
    slug: 'zh-tw',
    icon: '/languages/taiwan.png', openGraph: 'zh_TW',
    messages: zhTW,
  },
  it: { name: 'Italiano', slug: 'it', icon: '/languages/italy.png', openGraph: 'it_IT', messages: it },
  ko: { name: '한국어', slug: 'ko', icon: '/languages/south-korea.png', openGraph: 'ko_KR', messages: ko },
  fr: { name: 'Français', slug: 'fr', icon: '/languages/france.png', openGraph: 'fr_FR', messages: fr },
  de: { name: 'Deutsch', slug: 'de', icon: '/languages/german.png', openGraph: 'de_DE', messages: de },
  'pt-BR': {
    name: 'Português (Brasil)',
    slug: 'pt-br',
    icon: '/languages/brazil.png', openGraph: 'pt_BR',
    messages: ptBR,
  },
  ja: { name: '日本語', slug: 'ja', icon: '/languages/japanese.png', openGraph: 'ja_JP', messages: ja },
} satisfies Record<
  string,
  { name: string; slug: string; icon: string; openGraph: string; messages: Messages }
>;

export type SiteLocale = keyof typeof localeSettings;
export const indexablePaths = ['/', '/get-started', '/change-logs', '/posts', '/contact-us', '/privacy', '/terms'] as const;
export const sitePaths = [...indexablePaths, '/user-statistics', '/404'] as const;
export type SitePath = (typeof sitePaths)[number];
type CorePath = '/' | '/get-started';

export const siteLocales = Object.keys(localeSettings) as SiteLocale[];

export function localeFromSlug(slug: string) {
  return siteLocales.find((locale) => localeSettings[locale].slug === slug);
}

export function localeSlug(locale: SiteLocale) {
  return localeSettings[locale].slug;
}

export function localeIcon(locale: SiteLocale) {
  return localeSettings[locale].icon;
}

export function localeName(locale: SiteLocale) {
  return localeSettings[locale].name;
}

export function localizedPath(locale: SiteLocale, path: SitePath) {
  const slug = localeSlug(locale);
  return slug ? `/${slug}${path === '/' ? '' : path}` : path;
}

export function translator(locale: SiteLocale) {
  return (message: keyof Messages) => localeSettings[locale].messages[message];
}

export function corePageMetadata(locale: SiteLocale, path: CorePath): Metadata {
  const t = translator(locale);
  const home = path === '/';
  const title = t(
    home ? 'ea_fc_career_mode_player' : 'start_tracking_your_ea_fc'
  );
  const description = t(
    home ? 'follow_your_squads_story_in' : 'connect_your_windows_career_in'
  );
  return localizedMetadata(locale, path, title, description);
}

export function localizedMetadata(
  locale: SiteLocale,
  path: SitePath,
  title: string,
  description: string,
  index = true,
): Metadata {
  const metadata = pageMetadata(title, description, localizedPath(locale, path), index);
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      languages: Object.fromEntries([
        ...siteLocales.map((language) => [
          language,
          absoluteUrl(localizedPath(language, path)),
        ]),
        ['x-default', absoluteUrl(path)],
      ]),
    },
    openGraph: {
      ...metadata.openGraph,
      locale: localeSettings[locale].openGraph,
    },
  };
}
