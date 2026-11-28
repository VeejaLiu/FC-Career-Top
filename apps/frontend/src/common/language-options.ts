import english from '../assets/image/language/english.png';
import chinese from '../assets/image/language/chinese.png';
import french from '../assets/image/language/france.png';
import german from '../assets/image/language/german.png';
import japanese from '../assets/image/language/japanese.png';
import traditionalChinese from '../assets/image/language/taiwan.png';
import spanish from '../assets/image/language/spain.png';
import brazilianPortuguese from '../assets/image/language/brazil.png';
import italian from '../assets/image/language/italy.png';
import korean from '../assets/image/language/south-korea.png';
import { languages, type Language } from './language';

const icons: Record<Language, string> = {
  en: english,
  zh: chinese,
  fr: french,
  de: german,
  ja: japanese,
  'zh-TW': traditionalChinese,
  es: spanish,
  'pt-BR': brazilianPortuguese,
  it: italian,
  ko: korean,
};

export const languageOptions = (Object.keys(languages) as Language[]).map(
  (key) => ({ key, ...languages[key], icon: icons[key] }),
);
