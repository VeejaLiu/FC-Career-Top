import { Button, Tooltip } from '@douyinfe/semi-ui';
import { IconStar, IconStarStroked } from '@douyinfe/semi-icons';
import type { CareerPlayer } from '../../service/CareerApis';
import { careerCopy } from './copy';
import { careerUiCopy } from './ui-copy';

export function WatchButton({
  player,
  loading,
  onWatch,
}: {
  player: CareerPlayer;
  loading?: boolean;
  onWatch: (player: CareerPlayer) => void;
}) {
  const label = player.watched ? careerUiCopy().unwatch : careerCopy().watch;
  return (
    <Tooltip content={label}>
      <Button
        className="career-watch-button"
        theme="borderless"
        type={player.watched ? 'warning' : 'tertiary'}
        icon={player.watched ? <IconStar /> : <IconStarStroked />}
        aria-label={`${label} ${player.playerName}`}
        aria-pressed={player.watched}
        loading={loading}
        disabled={loading}
        onClick={() => onWatch(player)}
      />
    </Tooltip>
  );
}
