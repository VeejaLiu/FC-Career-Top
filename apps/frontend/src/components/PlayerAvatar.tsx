import { useEffect, useState, useSyncExternalStore } from 'react';
import { getAvatarUrl } from '../common/player-helper';
import placeholder from '../assets/image/player_avatar_placeholder.svg';
import { photoCatalogRevision, subscribePhotos, photoImageSource, pilotPhotoUrl, playerPhotosAllowed } from '../common/photo-catalog';
import { getDefaultGameVersionFromLocalStorage } from '../common/common';

export function PlayerAvatar({
  playerID,
  name,
  size = 48,
}: {
  playerID?: number | null;
  name: string;
  size?: number;
}) {
  useSyncExternalStore(subscribePhotos, photoCatalogRevision, photoCatalogRevision);
  const allowed = playerPhotosAllowed();
  const remote = allowed ? getAvatarUrl(playerID) : '';
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState<string[]>([]);
  const fallback = allowed ? pilotPhotoUrl(getDefaultGameVersionFromLocalStorage(), playerID) : '';
  const source = photoImageSource(remote, fallback, placeholder, failed);
  useEffect(() => {
    if (!remote || !failed.includes(remote)) return;
    const retry = window.setTimeout(() => setFailed([]), 60_000);
    return () => window.clearTimeout(retry);
  }, [remote, failed]);
  return (
    <img
      className="player-avatar"
      width={size}
      height={size}
      src={source}
      style={{
        backgroundImage: loaded === source ? undefined : `url(${placeholder})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
      onLoad={() => setLoaded(source)}
      alt={name}
      loading="lazy"
      onError={() => setFailed(previous => previous.includes(source) ? previous : [...previous, source])}
    />
  );
}
