import { UserApis } from '../service/UserApis.ts';

export function getToken() {
  return null; // Legacy tokens are used only by the one-time migration.
}

export function setToken() {
  localStorage.removeItem('fcd-token');
  localStorage.setItem('fct-session-generation', crypto.randomUUID());
  removeDefaultGameVersion();
}

export function removeToken() {
  localStorage.removeItem('fcd-token');
  localStorage.setItem('fct-session-generation', crypto.randomUUID());
  removeDefaultGameVersion();
  for (const version of [24, 25, 26, 27])
    localStorage.removeItem(`fct-career-${version}`);
}

export function getDefaultGameVersionFromLocalStorage() {
  const localGameVersion = localStorage.getItem('fcd-game-version');
  if (localGameVersion) {
    return parseInt(localGameVersion);
  } else {
    getDefaultGameVersion().then();
  }
}

export async function getDefaultGameVersion(): Promise<number> {
  const localGameVersion = localStorage.getItem('fcd-game-version');
  if (localGameVersion) {
    return parseInt(localGameVersion);
  }
  const userSetting = await UserApis.getUserSetting();
  const gameVersion = userSetting?.defaultGameVersion || 0;
  setDefaultGameVersion(gameVersion.toString());
  return userSetting?.defaultGameVersion || 0;
}

export function setDefaultGameVersion(gameVersion: string) {
  localStorage.setItem('fcd-game-version', gameVersion);
}

export function removeDefaultGameVersion() {
  localStorage.removeItem('fcd-game-version');
}
