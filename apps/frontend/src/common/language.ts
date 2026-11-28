export const languages = {
  en: { label: 'English', tag: 'en' },
  es: { label: 'Español', tag: 'es' },
  zh: { label: '简体中文', tag: 'zh-Hans' },
  'zh-TW': { label: '繁體中文', tag: 'zh-Hant' },
  it: { label: 'Italiano', tag: 'it' },
  ko: { label: '한국어', tag: 'ko' },
  fr: { label: 'Français', tag: 'fr' },
  de: { label: 'Deutsch', tag: 'de' },
  'pt-BR': { label: 'Português (Brasil)', tag: 'pt-BR' },
  ja: { label: '日本語', tag: 'ja' },
} as const;

export type Language = keyof typeof languages;
export const LANGUAGE_LOCAL_STORAGE_KEY = 'fcd-ui-default-language';

function matchLanguage(value: string | null | undefined): Language | undefined {
  const [base, ...subtags] = value?.trim().toLowerCase().split(/[-_]/) ?? [];
  if (base === 'zh') {
    const script = subtags.find(
      (subtag) => subtag === 'hans' || subtag === 'hant',
    );
    const traditionalRegion = subtags.some((subtag) =>
      ['tw', 'hk', 'mo'].includes(subtag),
    );
    return script === 'hant' || (!script && traditionalRegion) ? 'zh-TW' : 'zh';
  }
  if (base === 'pt') return 'pt-BR';
  if (base && Object.prototype.hasOwnProperty.call(languages, base))
    return base as Language;
}

export function resolveLanguage(
  savedLanguage: string | null | undefined,
  browserLanguages: readonly string[],
): Language {
  const saved = matchLanguage(savedLanguage);
  if (saved) return saved;
  for (const browserLanguage of browserLanguages) {
    const matched = matchLanguage(browserLanguage);
    if (matched) return matched;
  }
  return 'en';
}

export function currentLanguage(): Language {
  return resolveLanguage(
    localStorage.getItem(LANGUAGE_LOCAL_STORAGE_KEY),
    navigator.languages?.length ? navigator.languages : [navigator.language],
  );
}
