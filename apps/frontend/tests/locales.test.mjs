import assert from 'node:assert/strict';
import { test } from 'node:test';
import { languages, resolveLanguage } from '../src/common/language.ts';
import de from '../src/locales/de_DE.ts';
import en from '../src/locales/en_GB.ts';
import es from '../src/locales/es.ts';
import fr from '../src/locales/fr_FR.ts';
import it from '../src/locales/it.ts';
import ja from '../src/locales/ja_JP.ts';
import ko from '../src/locales/ko_KR.ts';
import ptBR from '../src/locales/pt_BR.ts';
import zh from '../src/locales/zh_CN.ts';
import zhTW from '../src/locales/zh_TW.ts';

test('saved and browser languages retain legacy codes and regional choices', () => {
  for (const [input, expected] of [
    ['en_US', 'en'],
    ['fr_CA', 'fr'],
    ['de-AT', 'de'],
    ['ja_JP', 'ja'],
    ['zh_CN', 'zh'],
    ['zh_Hant', 'zh-TW'],
    ['zh-HK', 'zh-TW'],
    ['zh-MO', 'zh-TW'],
    ['zh-Hans-TW', 'zh'],
    ['pt_BR', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['es-MX', 'es'],
    ['it-CH', 'it'],
    ['ko_KR', 'ko'],
    ['toString', 'en'],
  ]) {
    assert.equal(resolveLanguage(input, []), expected, input);
  }
  assert.equal(resolveLanguage('zh_CN', ['zh-TW', 'en']), 'zh');
  assert.equal(resolveLanguage(null, ['nl-NL', 'pt-PT', 'es']), 'pt-BR');
  assert.equal(resolveLanguage('invalid', ['es-AR']), 'es');
  assert.equal(resolveLanguage(null, []), 'en');
});

const dictionaries = {
  en,
  zh,
  'zh-TW': zhTW,
  es,
  'pt-BR': ptBR,
  fr,
  de,
  it,
  ja,
  ko,
};

function entries(dictionary, parent = '') {
  return Object.entries(dictionary).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[parent + key, value]]
      : entries(value, parent + key + '.'),
  );
}

function placeholders(value) {
  return [...value.matchAll(/\{[A-Za-z]+\}/g)]
    .map(([placeholder]) => placeholder)
    .sort();
}

test('each selectable language supplies the app strings and interpolation tokens', () => {
  assert.deepEqual(
    Object.keys(dictionaries).sort(),
    Object.keys(languages).sort(),
  );

  const baseline = entries(en);
  for (const [language, dictionary] of Object.entries(dictionaries)) {
    const translated = new Map(entries(dictionary));
    for (const [key, original] of baseline) {
      const value = translated.get(key);
      assert.ok(value?.trim(), `${language} is missing ${key}`);
      assert.deepEqual(
        placeholders(value),
        placeholders(original),
        `${language} ${key}`,
      );
    }
  }
});
