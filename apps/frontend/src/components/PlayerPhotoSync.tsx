import { useEffect } from 'react';
import { getDefaultGameVersion } from '../common/common';
import { setPlayerPhotoAccess, updatePhotoCatalog } from '../common/photo-catalog';

export function PlayerPhotoSync() {
  useEffect(() => {
    let stopped = false;
    let loading = false;
    const refresh = async () => {
      if (stopped || loading || document.visibilityState === 'hidden') return;
      loading = true;
      const generation = localStorage.getItem('fct-session-generation');
      try {
        const version = await getDefaultGameVersion();
        if (stopped) return;
        const response = await fetch(`/api/v1/player/photos?gameVersion=${version}`, { credentials: 'same-origin', signal: AbortSignal.timeout(10_000) });
        if (stopped || generation !== localStorage.getItem('fct-session-generation')) return;
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) setPlayerPhotoAccess(generation, false);
          return;
        }
        const data = await response.json();
        if (!stopped && generation === localStorage.getItem('fct-session-generation')) {
          setPlayerPhotoAccess(generation, data.allowed === true);
          if (data.allowed === true) updatePhotoCatalog(version, data.photos);
        }
      } catch { /* Retain available photos while offline or during backend rollout. */ }
      finally { loading = false; }
    };
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 60_000);
    const onRefresh = () => { void refresh(); };
    window.addEventListener('fct-snapshot-saved', onRefresh);
    window.addEventListener('fct-player-scope-changed', onRefresh);
    window.addEventListener('fct-session-expired', onRefresh);
    window.addEventListener('focus', onRefresh);
    document.addEventListener('visibilitychange', onRefresh);
    return () => {
      stopped = true;
      setPlayerPhotoAccess(null, false);
      clearInterval(interval);
      window.removeEventListener('fct-snapshot-saved', onRefresh);
      window.removeEventListener('fct-player-scope-changed', onRefresh);
      window.removeEventListener('fct-session-expired', onRefresh);
      window.removeEventListener('focus', onRefresh);
      document.removeEventListener('visibilitychange', onRefresh);
    };
  }, []);
  return null;
}
