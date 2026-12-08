import { useEffect, useMemo } from 'react';
import { Button, LocaleConsumer, Select } from '@douyinfe/semi-ui';
import { IconRefresh } from '@douyinfe/semi-icons';
import { PlayerApis } from '../../service/PlayerApis';
import { comparePlayerPosition } from '../../common/player-sort';
import { usePlayerResource } from '../../hooks/usePlayerResource';

interface Props {
  playerID: number;
  setPlayerID: (id: number) => void;
}

export default function PlayerPickerComponent({
  playerID,
  setPlayerID,
}: Props) {
  const {
    data: players,
    loading,
    error,
    refreshing,
    reload,
  } = usePlayerResource('players', PlayerApis.getPlayerList);
  const sortedPlayers = useMemo(
    () => [...(players || [])].sort(comparePlayerPosition),
    [players],
  );
  useEffect(() => {
    if (!playerID && sortedPlayers.length)
      setPlayerID(sortedPlayers[0].playerID);
  }, [playerID, sortedPlayers, setPlayerID]);

  return (
    <LocaleConsumer componentName="PlayerDetailPage">
      {(locale: any) => (
        <div className="player-picker">
          <Select
            aria-label={locale.BasicInfo.PlayerName}
            placeholder={locale.BasicInfo.PlayerName}
            filter
            loading={loading}
            value={playerID || undefined}
            onChange={(value) => setPlayerID(Number(value))}
            optionList={sortedPlayers.map((player) => ({
              value: player.playerID,
              label: `${player.position1} · ${player.playerName} (#${player.playerID})`,
            }))}
          />
          <LocaleConsumer componentName="SettingsPage">
            {(settings: any) => (
              <Button
                icon={<IconRefresh />}
                aria-label={settings.Refresh}
                theme={error ? 'solid' : 'borderless'}
                loading={loading || refreshing}
                onClick={reload}
              />
            )}
          </LocaleConsumer>
        </div>
      )}
    </LocaleConsumer>
  );
}
