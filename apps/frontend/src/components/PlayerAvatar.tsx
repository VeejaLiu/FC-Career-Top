import { useState } from 'react';
import { getAvatarUrl } from '../common/player-helper';
import placeholder from '../assets/image/player_avatar_placeholder.svg';

export function PlayerAvatar({
  playerID,
  name,
  size = 48,
}: {
  playerID: number;
  name: string;
  size?: number;
}) {
  const remote = getAvatarUrl(playerID);
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState('');
  const source = !remote || failed === remote ? placeholder : remote;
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
      onError={() => setFailed(remote)}
    />
  );
}
