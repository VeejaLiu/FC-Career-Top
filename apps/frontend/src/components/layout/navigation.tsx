import { IconFolderStroked, IconLink, IconUserGroup } from '@douyinfe/semi-icons';
// Player details and trends live within Squad; existing deep links stay valid.
export const navigationItems = [
  { path: '/career', label: 'CareerHub', mobileLabel: 'MobileSaves', icon: <IconFolderStroked /> },
  { path: '/players', label: 'PlayersList', mobileLabel: 'MobilePlayers', icon: <IconUserGroup /> },
  { path: '/get-started', label: 'GetStarted', mobileLabel: 'MobileSetup', icon: <IconLink /> },
] as const;
