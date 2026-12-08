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
import turkish from '../assets/image/language/tr.svg';
import dutch from '../assets/image/language/nl.svg';
import russian from '../assets/image/language/ru.svg';
import swedish from '../assets/image/language/sv.svg';
import polish from '../assets/image/language/pl.svg';
import europeanPortuguese from '../assets/image/language/pt-PT.svg';
import danish from '../assets/image/language/da.svg';
import norwegianNynorsk from '../assets/image/language/nn.svg';
import serbian from '../assets/image/language/sr.svg';
import hungarian from '../assets/image/language/hu.svg';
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
  tr: turkish,
  nl: dutch,
  ru: russian,
  sv: swedish,
  pl: polish,
  'pt-PT': europeanPortuguese,
  da: danish,
  nn: norwegianNynorsk,
  sr: serbian,
  hu: hungarian,
};

export const languageOptions = (Object.keys(languages) as Language[]).map(
  (key) => ({ key, ...languages[key], icon: icons[key] }),
);
