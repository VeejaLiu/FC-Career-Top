import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Button,
  LocaleConsumer,
  Notification,
  Select,
  Switch,
} from '@douyinfe/semi-ui';
import { UserApis } from '../../service/UserApis';
import {
  currentLanguage,
  LANGUAGE_LOCAL_STORAGE_KEY,
} from '../../common/language';
import {
  getAppearance,
  setAppearance,
  type Appearance,
} from '../../common/appearance';
import { languageOptions } from '../../common/language-options';
import ApiSecretKeyComponent from './ApiSecretKeyComponent';
import AccountSettingComponent from './AccountSettingComponent';
import ArchivedSaves from './ArchivedSaves';
import './SettingsPage.css';

function LanguageSettings() {
  const selected = currentLanguage();
  return (
    <LocaleConsumer componentName="Navbar">
      {(copy: { Language: string }) => (
        <section
          className="settings-section settings-choice settings-language"
          aria-labelledby="language-heading"
        >
          <h2 id="language-heading">{copy.Language}</h2>
          <Select
            aria-label={copy.Language}
            value={selected}
            maxHeight={320}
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
        </section>
      )}
    </LocaleConsumer>
  );
}

function SettingsContent({ copy }: { copy: any }) {
  const [appearance, setSelectedAppearance] = useState(getAppearance);
  const [settings, setSettings] =
    useState<Awaited<ReturnType<typeof UserApis.getUserSetting>>>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const saving = useRef(false);
  const load = useCallback(async () => {
    setLoading(true);
    setSettings(await UserApis.getUserSetting());
    setLoading(false);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function update(category: string, value: boolean, subItem?: string) {
    if (saving.current) return;
    saving.current = true;
    setLoading(true);
    const result = await UserApis.updateUserSetting({
      category,
      subItem,
      value,
    });
    if (!result.success)
      Notification.error({ title: copy.SaveFailed, duration: 3 });
    await load();
    saving.current = false;
  }
  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    if (await UserApis.doLogout()) window.location.assign('/');
    else {
      Notification.error({ title: copy.LogoutFailed, duration: 3 });
      setLoggingOut(false);
    }
  }
  const notificationItems = [
    {
      label: copy.PlayerOverallPotentialUpdate,
      setting: 'PlayerUpdate_Overall' as const,
      subItem: 'PlayerUpdate.Overall',
    },
    {
      label: copy.PlayerSkillMoveUpdate,
      setting: 'PlayerUpdate_SkillMove' as const,
      subItem: 'PlayerUpdate.SkillMove',
    },
    {
      label: copy.PlayerWeakFootUpdate,
      setting: 'PlayerUpdate_WeakFoot' as const,
      subItem: 'PlayerUpdate.WeakFoot',
    },
  ];
  return (
    <div className="page-container settings-page">
      <header className="settings-page-heading">
        <h1>{copy.Settings}</h1>
        <p>{copy.SettingsDescription}</p>
      </header>
      <LanguageSettings />
      <section
        className="settings-section settings-choice settings-appearance"
        aria-labelledby="appearance-heading"
      >
        <h2 id="appearance-heading">{copy.Appearance}</h2>
        <Select
          aria-label={copy.Appearance}
          value={appearance}
          optionList={[
            { value: 'system', label: copy.AppearanceSystem },
            { value: 'light', label: copy.AppearanceLight },
            { value: 'dark', label: copy.AppearanceDark },
          ]}
          onChange={(value) => {
            const next = value as Appearance;
            setAppearance(next);
            setSelectedAppearance(next);
          }}
        />
      </section>
      <section
        className="settings-section"
        aria-labelledby="notifications-heading"
      >
        <div className="settings-section-heading settings-notifications-heading">
          <div>
            <h2 id="notifications-heading">{copy.Notifications}</h2>
            <p>{copy.NotificationsDescription}</p>
          </div>
          <Switch
            aria-label={copy.EnableNotifications}
            checked={Boolean(settings?.enableNotification)}
            loading={loading}
            disabled={loading || !settings}
            onChange={(value) => void update('enable_notification', value)}
          />
        </div>
        {!loading && !settings && (
          <div className="settings-load-error" role="alert">
            {copy.LoadFailed}
            <Button
              className="settings-button"
              theme="outline"
              type="tertiary"
              onClick={() => void load()}
            >
              {copy.Retry}
            </Button>
          </div>
        )}
        {notificationItems.map((item) => (
          <div className="settings-switch-row" key={item.setting}>
            <div className="settings-field-label">{item.label}</div>
            <Switch
              aria-label={item.label}
              checked={Boolean(
                settings?.enableNotification &&
                  settings.notificationItems?.[item.setting],
              )}
              loading={loading}
              disabled={loading || !settings?.enableNotification}
              onChange={(value) =>
                void update('notification_items', value, item.subItem)
              }
            />
          </div>
        ))}
      </section>
      <AccountSettingComponent localeData={copy} />
      <ApiSecretKeyComponent localeData={copy} />
      <ArchivedSaves />
      <section className="settings-session">
        <div>
          <h2>{copy.Logout}</h2>
          <p>{copy.LogoutDescription}</p>
        </div>
        <Button
          className="settings-button settings-button-danger"
          theme="outline"
          type="danger"
          disabled={loggingOut}
          onClick={() => void logout()}
        >
          {copy.Logout}
        </Button>
      </section>
    </div>
  );
}
export default function SettingsPage() {
  return (
    <LocaleConsumer componentName="SettingsPage">
      {(copy: any) => <SettingsContent copy={copy} />}
    </LocaleConsumer>
  );
}
