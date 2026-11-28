import tr from './extended-content/tr.json';
import nl from './extended-content/nl.json';
import ru from './extended-content/ru.json';
import sv from './extended-content/sv.json';
import pl from './extended-content/pl.json';
import ptPT from './extended-content/pt-PT.json';
import da from './extended-content/da.json';
import nn from './extended-content/nn.json';
import sr from './extended-content/sr.json';
import hu from './extended-content/hu.json';

const extension = {
  tr,
  nl,
  ru,
  sv,
  pl,
  'pt-PT': ptPT,
  da,
  nn,
  sr,
  hu,
};

export function extendedCopy(language: string) {
  return Object.prototype.hasOwnProperty.call(extension, language)
    ? extension[language as keyof typeof extension]
    : undefined;
}
