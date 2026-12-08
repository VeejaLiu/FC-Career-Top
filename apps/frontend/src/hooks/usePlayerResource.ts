import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { getDefaultGameVersion } from '../common/common';
import { selectedCareer } from '../service/CareerApis';
import { createPlayerResourceCache } from './player-resource-cache';

let revision = 0;
let snapshotVersion = 0;
function readScope() {
  const version = localStorage.getItem('fcd-game-version');
  return version === null
    ? undefined
    : JSON.stringify([
        localStorage.getItem('fct-session-generation'),
        version,
        selectedCareer(Number(version)),
      ]);
}
let scope = readScope();
const listeners = new Set<() => void>();
function publish() {
  revision++;
  listeners.forEach((listener) => listener());
}
const cache = createPlayerResourceCache(publish);
const getRevision = () => revision;
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function onScopeChange() {
  const nextScope = readScope();
  if (scope === nextScope) return;
  scope = nextScope;
  cache.clear();
}

window.addEventListener('fct-player-scope-changed', onScopeChange);
window.addEventListener('storage', onScopeChange);
window.addEventListener('fct-session-expired', () => cache.clear());
window.addEventListener('fct-snapshot-saved', () => {
  snapshotVersion++;
  cache.invalidate();
});

export function usePlayerResource<T>(
  resource: string,
  loader: () => Promise<T>,
  enabled = true,
) {
  useSyncExternalStore(subscribe, getRevision);
  const key = scope === undefined ? undefined : JSON.stringify([scope, resource]);
  const [bootstrap, setBootstrap] = useState({ attempt: 0, failed: false });
  const snapshot = snapshotVersion;
  const entry = enabled && key ? cache.get(key) : undefined;
  const reload = useCallback(() => {
    if (!enabled) return;
    if (key) void cache.load(key, loader, true);
    else setBootstrap(({ attempt }) => ({ attempt: attempt + 1, failed: false }));
  }, [enabled, key, loader]);

  useEffect(() => {
    if (!enabled) return;
    if (key) {
      void cache.load(key, loader);
      return;
    }
    let active = true;
    void getDefaultGameVersion().catch(() => {
      if (active) setBootstrap((previous) => ({ ...previous, failed: true }));
    });
    return () => { active = false; };
  }, [enabled, key, loader, snapshot, bootstrap.attempt]);

  const error = enabled && (key
    ? entry?.data === undefined && Boolean(entry?.error)
    : bootstrap.failed);
  return {
    data: entry?.data as T | undefined,
    loading: enabled && entry?.data === undefined && !error,
    error,
    refreshing: entry?.data !== undefined && Boolean(entry?.pending),
    reload,
  };
}
