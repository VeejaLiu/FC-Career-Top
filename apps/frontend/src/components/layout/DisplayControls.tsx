import { useSyncExternalStore } from 'react';
import { IconMoon, IconSun } from '@douyinfe/semi-icons';
import { LocaleConsumer, Select } from '@douyinfe/semi-ui';
import {
  isDarkAppearance,
  setAppearance,
  subscribeAppearance,
} from '../../common/appearance';
import { currentLanguage, LANGUAGE_LOCAL_STORAGE_KEY } from '../../common/language';
import { languageOptions } from '../../common/language-options';
import { HeaderIconButton } from './HeaderIconButton';

export function LanguageSelect({ label }: { label: string }) {
  const selected = currentLanguage();
  return (
    <Select
      aria-label={label}
      value={selected}
      position="bottomRight"
      motion={false}
      maxHeight={320}
      dropdownClassName="language-menu"
      dropdownMatchSelectWidth={false}
      dropdownStyle={{ minWidth: 200, maxWidth: '90vw' }}
      optionList={languageOptions.map((option) => ({
        value: option.key,
        label: (
          <span className="app-language-label" lang={option.tag}>
            <img src={option.icon} alt="" />
            <span>{option.label}</span>
          </span>
        ),
      }))}
      onChange={(value) => {
        if (typeof value !== 'string' || value === selected) return;
        localStorage.setItem(LANGUAGE_LOCAL_STORAGE_KEY, value);
        window.location.reload();
      }}
    />
  );
}

export function DisplayControls({ languageLabel }: { languageLabel: string }) {
  const dark = useSyncExternalStore(subscribeAppearance, isDarkAppearance);
  return (
    <div className="display-controls">
      <LocaleConsumer componentName="SettingsPage">
        {(copy: { AppearanceLight: string; AppearanceDark: string }) => {
          const target = dark ? copy.AppearanceLight : copy.AppearanceDark;
          return (
            <HeaderIconButton
              htmlType="button"
              aria-label={target}
              title={target}
              onClick={() => setAppearance(dark ? 'light' : 'dark')}
            >
              {dark ? <IconMoon /> : <IconSun />}
            </HeaderIconButton>
          );
        }}
      </LocaleConsumer>
      <LanguageSelect label={languageLabel} />
    </div>
  );
}
