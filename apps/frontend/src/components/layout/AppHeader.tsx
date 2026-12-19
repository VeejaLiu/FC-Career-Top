import { DisplayControls } from './DisplayControls';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  LocaleConsumer,
  Notification,
  Select,
  SideSheet,
  Spin,
} from '@douyinfe/semi-ui';
import {
  IconBell,
  IconExit,
  IconSetting,
} from '@douyinfe/semi-icons';
import {
  getDefaultGameVersion,
  removeDefaultGameVersion,
} from '../../common/common';
import { PlayerApis } from '../../service/PlayerApis';
import { UserApis } from '../../service/UserApis';
import { NotificationApis } from '../../service/NotificationApis';
import { preloadPlayerListPage } from '../../pages/player-route-loaders';
import { navigationItems } from './navigation';
import { ResponsivePopover } from '../ResponsivePopover';
import { HeaderIconButton } from './HeaderIconButton';
import { ProAccessDialog, proAccessCopy } from '../ProAccessDialog';
import logo from '../../assets/image/logo.svg';
import { CareerBar } from '../../pages/CareerPage/CareerBar';
import { GAME_VERSIONS } from '../../constant/game-versions';
import { type Career, careerRequest, chooseCareer, selectCareer } from '../../service/CareerApis';

const NotificationPopover = lazy(() =>
  import('../NotificationPopover').then(({ NotificationPopover }) => ({
    default: NotificationPopover,
  })),
);

function GameVersionSwitcher({
  version,
  compact = false,
}: {
  version?: number;
  compact?: boolean;
}) {
  const [switching, setSwitching] = useState(false);
  return (
    <LocaleConsumer componentName="WebsiteLogoComponent">
      {(locale: any) => (
        <div className="account-sheet-field">
          {!compact && <span>{locale.switchVersion}</span>}
          <Select
            className="game-version-select"
            aria-label={locale.switchVersion}
            dropdownMatchSelectWidth={!compact}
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
                  title: locale.errorTitle,
                  content: locale.switchError,
                });
              }
            }}
          />
        </div>
      )}
    </LocaleConsumer>
  );
}

export function AppHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [playerCount, setPlayerCount] = useState(0);
  const [username, setUsername] = useState('');
  const [proOpen, setProOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [version, setVersion] = useState<number>();
  const [careers, setCareers] = useState<Career[]>([]);
  const [career, setCareer] = useState<Career>();
  const [careerLoadFailed, setCareerLoadFailed] = useState(false);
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
    window.addEventListener('fct-careers-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('fct-notifications-updated', refresh);
      window.removeEventListener('fct-careers-updated', refresh);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let request = 0;
    const loadCareer = async () => {
      const current = ++request;
      try {
        const gameVersion = await getDefaultGameVersion();
        if (!active || current !== request) return;
        setVersion(gameVersion);
        const list = await careerRequest<Career[]>();
        if (!active || current !== request) return;
        const selected = chooseCareer(list, gameVersion);
        if (selected) selectCareer(gameVersion, selected.id);
        setCareers(list);
        setCareer(selected);
        setCareerLoadFailed(false);
      } catch {
        if (active && current === request) setCareerLoadFailed(true);
      }
    };
    void loadCareer();
    window.addEventListener('fct-careers-updated', loadCareer);
    return () => {
      active = false;
      window.removeEventListener('fct-careers-updated', loadCareer);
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
          {version != null && (
            <div className="app-current-career">
              <GameVersionSwitcher version={version} compact />
              <CareerBar
                compactLabel={locale.MobileSaves}
                careers={careers}
                current={career}
                version={version}
                loadFailed={careerLoadFailed}
                onCreated={() => setAccountOpen(false)}
              />
            </div>
          )}
          <div className="app-header-actions">
            <Button
              htmlType="button"
              className="app-pro-button"
              aria-label={proAccessCopy().title}
              aria-haspopup="dialog"
              onClick={() => setProOpen(true)}
            >
              Pro
            </Button>
            {proOpen && <ProAccessDialog onClose={() => setProOpen(false)} />}
            <LocaleConsumer componentName="NotificationPopover">
              {(notificationLocale: any) => (
                <ResponsivePopover
                  title={notificationLocale.Title}
                  desktopWidth={440}
                  mobileClassName="mobile-notifications"
                  content={
                    version == null ? null : (
                      <Suspense fallback={<Spin size="small" />}>
                        <NotificationPopover
                          key={`${version}:${career?.id ?? ''}`}
                          gameVersion={version}
                          careerId={career?.id}
                          updateUnreadCount={refreshUnread}
                        />
                      </Suspense>
                    )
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
            <DisplayControls languageLabel={locale.Language} />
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
                      title: locale.ErrorTitle,
                      content: locale.LogoutFailed,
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
                <strong>{username || locale.Guest}</strong>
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
              <div className="account-sheet-career">
                <GameVersionSwitcher version={version} />
                {version ? (
                  <CareerBar
                    careers={careers}
                    current={career}
                    version={version}
                    loadFailed={careerLoadFailed}
                    onCreated={() => setAccountOpen(false)}
                  />
                ) : null}
              </div>
            </div>
          </SideSheet>
          <nav className="app-navigation" aria-label="FC Career Top">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                aria-label={locale[item.label]}
                onPointerEnter={item.path === '/players' ? preloadPlayerListPage : undefined}
                onFocus={item.path === '/players' ? preloadPlayerListPage : undefined}
                className={({ isActive }) =>
                  `app-navigation-link ${isActive || (item.path === '/career' && pathname === '/') || (item.path === '/players' && pathname.startsWith('/players')) ? 'active' : ''}`
                }
              >
                {item.icon}
                <span className="app-navigation-label">
                  {locale[item.label]}
                  {item.path === '/players' ? ` (${playerCount})` : ''}
                </span>
                <span className="app-navigation-short-label">{locale[item.mobileLabel]}</span>
              </NavLink>
            ))}
          </nav>
        </header>
      )}
    </LocaleConsumer>
  );
}
