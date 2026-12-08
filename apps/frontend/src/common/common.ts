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

let defaultVersionRequest:
  | { generation: string | null; promise: Promise<number> }
  | undefined;

export async function getDefaultGameVersion(): Promise<number> {
  const localGameVersion = localStorage.getItem('fcd-game-version');
  if (localGameVersion) {
    return parseInt(localGameVersion);
  }
  const generation = localStorage.getItem('fct-session-generation');
  if (defaultVersionRequest?.generation === generation)
    return defaultVersionRequest.promise;

  const promise = UserApis.getUserSetting()
    .then((settings) => {
      const version = settings?.defaultGameVersion || 0;
      if (generation === localStorage.getItem('fct-session-generation') &&
          localStorage.getItem('fcd-game-version') === null) {
        setDefaultGameVersion(String(version));
      }
      return version;
    })
    .finally(() => {
      if (defaultVersionRequest?.promise === promise) defaultVersionRequest = undefined;
    });
  defaultVersionRequest = { generation, promise };
  return promise;
}

export function setDefaultGameVersion(gameVersion: string) {
  if (localStorage.getItem('fcd-game-version') === gameVersion) return;
  localStorage.setItem('fcd-game-version', gameVersion);
  window.dispatchEvent(new Event('fct-player-scope-changed'));
}

export function removeDefaultGameVersion() {
  localStorage.removeItem('fcd-game-version');
  window.dispatchEvent(new Event('fct-player-scope-changed'));
}
