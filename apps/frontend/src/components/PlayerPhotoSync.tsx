import { useEffect } from 'react';
import { getDefaultGameVersion } from '../common/common';
import { updatePhotoCatalog } from '../common/photo-catalog';

export function PlayerPhotoSync() {
  useEffect(() => {
    let stopped = false;
    let loading = false;
    const refresh = async () => {
      if (stopped || loading || document.visibilityState === 'hidden') return;
      loading = true;
      try {
        const version = await getDefaultGameVersion();
        if (stopped) return;
        const response = await fetch(`/api/v1/player/photos?gameVersion=${version}`, { credentials: 'same-origin', signal: AbortSignal.timeout(10_000) });
        if (!response.ok) return;
        const data = await response.json();
        if (!stopped) updatePhotoCatalog(version, data.photos);
      } catch { /* Retain available photos while offline or during backend rollout. */ }
      finally { loading = false; }
    };
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 60_000);
    const onRefresh = () => { void refresh(); };
    window.addEventListener('fct-snapshot-saved', onRefresh);
    window.addEventListener('focus', onRefresh);
    document.addEventListener('visibilitychange', onRefresh);
    return () => {
      stopped = true;
      clearInterval(interval);
      window.removeEventListener('fct-snapshot-saved', onRefresh);
      window.removeEventListener('focus', onRefresh);
      document.removeEventListener('visibilitychange', onRefresh);
    };
  }, []);
  return null;
}
