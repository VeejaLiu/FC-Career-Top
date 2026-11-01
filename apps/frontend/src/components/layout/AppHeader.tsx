import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  LocaleConsumer,
  Notification,
  Select,
  SideSheet,
} from '@douyinfe/semi-ui';
import {
  IconBell,
  IconExit,
  IconSetting,
  IconTick,
} from '@douyinfe/semi-icons';
import {
  getDefaultGameVersion,
  removeDefaultGameVersion,
} from '../../common/common';
import {
  LANGUAGE_LOCAL_STORAGE_KEY,
  normalizeLanguage,
} from '../../common/language';
import { languageOptions } from '../../common/language-options';
import { PlayerApis } from '../../service/PlayerApis';
import { UserApis } from '../../service/UserApis';
import { NotificationApis } from '../../service/NotificationApis';
import { NotificationPopover } from '../NotificationPopover';
import { navigationItems } from './navigation';
import { ResponsivePopover } from '../ResponsivePopover';
import { HeaderIconButton } from './HeaderIconButton';
import logo from '../../assets/image/logo.svg';
import { CareerBar } from '../../pages/CareerPage/CareerBar';
import { GAME_VERSIONS } from '../../constant/game-versions';

function GameVersionSwitcher() {
  const [version, setVersion] = useState<number>();
  const [switching, setSwitching] = useState(false);
  useEffect(() => {
    getDefaultGameVersion().then(setVersion);
  }, []);
  return (
    <LocaleConsumer componentName="WebsiteLogoComponent">
      {(locale: any) => (
        <Select
          className="game-version-select"
          aria-label={locale.switchVersion}
          value={version}
          placeholder="FC"
          loading={switching}
          disabled={switching}
          optionList={GAME_VERSIONS.map((value) => ({
            value,
            label: `FC ${value}`,
          }))}
          onChange={async (value) => {
            if (Number(value) === version || switching) return;
            setSwitching(true);
            const updated = await UserApis.updateUserSetting({
              category: 'default_game_version',
              value: Number(value),
            });
            if (updated?.success) {
              removeDefaultGameVersion();
              window.location.reload();
            } else {
              setSwitching(false);
              Notification.error({
                title: 'Error',
                content: updated?.message || 'Please try again',
              });
            }
          }}
        />
      )}
    </LocaleConsumer>
  );
}

export function AppHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [playerCount, setPlayerCount] = useState(0);
  const [username, setUsername] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const currentLanguage = normalizeLanguage(
    localStorage.getItem(LANGUAGE_LOCAL_STORAGE_KEY) || navigator.language,
  );
  const refreshUnread = useCallback(
    async () =>
      setUnreadCount(await NotificationApis.getUnreadNotificationsCount()),
    [],
  );

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const [count, unread] = await Promise.all([
        PlayerApis.getPlayerCount(),
        NotificationApis.getUnreadNotificationsCount(),
      ]);
      if (active) {
        setPlayerCount(count);
        setUnreadCount(unread);
      }
    };
    refresh();
    UserApis.getUserInfo().then((user) => {
      if (active) setUsername(user?.username || '');
    });
    window.addEventListener('fct-notifications-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('fct-notifications-updated', refresh);
    };
  }, []);

  return (
    <LocaleConsumer componentName="Navbar">
      {(locale: any) => (
        <header className="app-header">
          <NavLink
            className="app-brand"
            to="/career"
            aria-label="FC Career Top"
          >
            <img
              className="app-brand-logo"
              src={logo}
              alt="FC Career Top"
              width={44}
              height={44}
            />
          </NavLink>
          <GameVersionSwitcher />
          <CareerBar />
          <div className="app-header-actions">
            <LocaleConsumer componentName="NotificationPopover">
              {(notificationLocale: any) => (
                <ResponsivePopover
                  title={notificationLocale.Title}
                  desktopWidth={440}
                  mobileClassName="mobile-notifications"
                  content={
                    <NotificationPopover updateUnreadCount={refreshUnread} />
                  }
                >
                  <HeaderIconButton
                    aria-label={notificationLocale.Title}
                    unreadCount={unreadCount}
                  >
                    <IconBell size="large" />
                  </HeaderIconButton>
                </ResponsivePopover>
              )}
            </LocaleConsumer>
            <HeaderIconButton
              aria-label={locale.MyAccount}
              aria-expanded={accountOpen}
              aria-controls="account-sheet-content"
              onClick={() => setAccountOpen(true)}
            >
              <Avatar size="small" color="light-blue">
                {username.charAt(0).toUpperCase()}
              </Avatar>
            </HeaderIconButton>
          </div>
          <SideSheet
            className="account-sheet"
            title={locale.MyAccount}
            aria-label={locale.MyAccount}
            visible={accountOpen}
            placement="right"
            width="min(360px, 100vw)"
            onCancel={() => setAccountOpen(false)}
            footer={
              <Button
                htmlType="button"
                className="account-sheet-action"
                theme="borderless"
                type="tertiary"
                onClick={async () => {
                  if (await UserApis.doLogout()) window.location.assign('/');
                  else
                    Notification.error({
                      title: 'Error',
                      content: 'Failed to logout, please try again',
                    });
                }}
              >
                <IconExit />
                {locale.Logout}
              </Button>
            }
          >
            <div id="account-sheet-content" className="account-sheet-content">
              <div className="account-sheet-profile">
                <Avatar color="light-blue">
                  {username.charAt(0).toUpperCase()}
                </Avatar>
                <strong>{username || 'Guest'}</strong>
              </div>
              <Button
                htmlType="button"
                className="account-sheet-action"
                theme="borderless"
                type="tertiary"
                onClick={() => {
                  setAccountOpen(false);
                  navigate('/settings');
                }}
              >
                <IconSetting />
                {locale.Settings}
              </Button>
              <section
                className="account-sheet-languages"
                aria-label={locale.Language}
              >
                <h2>{locale.Language}</h2>
                {languageOptions.map((option) => (
                  <Button
                    key={option.key}
                    htmlType="button"
                    className="account-sheet-language"
                    theme="borderless"
                    type="tertiary"
                    aria-pressed={option.key === currentLanguage}
                    onClick={() => {
                      if (option.key === currentLanguage) return;
                      localStorage.setItem(
                        LANGUAGE_LOCAL_STORAGE_KEY,
                        option.key,
                      );
                      window.location.reload();
                    }}
                  >
                    <img
                      className="account-language-flag"
                      src={option.icon}
                      alt=""
                    />
                    <span>{option.label}</span>
                    {option.key === currentLanguage && (
                      <IconTick size="small" />
                    )}
                  </Button>
                ))}
              </section>
            </div>
          </SideSheet>
          <nav className="app-navigation" aria-label="FC Career Top">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `app-navigation-link ${isActive || (item.path === '/career' && pathname === '/') || (item.path === '/players' && pathname.startsWith('/players')) ? 'active' : ''}`
                }
              >
                {item.icon}
                <span>
                  {locale[item.label]}
                  {item.path === '/players' ? ` (${playerCount})` : ''}
                </span>
              </NavLink>
            ))}
          </nav>
        </header>
      )}
    </LocaleConsumer>
  );
}
