import { SquadNavigation } from '../../components/layout/SquadNavigation';
import { Link } from 'react-router-dom';
import { LocaleConsumer } from '@douyinfe/semi-ui';
import { useMemo, useRef, useState } from 'react';
import { PlayerApis } from '../../service/PlayerApis';
import { getColorByPositionType } from '../../common/player-helper';
import {
  LoadErrorComponent,
  PlayerLoadingComponent,
  NoDataComponent,
} from '../../components/Other';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { PlayerTrendChart } from '../../components/PlayerTrendChart';
import './PlayerTrendsPage.css';
import { usePlayerResource } from '../../hooks/usePlayerResource';

import { PlayerFilterBar, PlayerFilterEmpty } from '../../components/PlayerFilterBar';
import { filterPlayers, playerPositionTypes, type PlayerPosition } from '../../common/player-filters';

export default function PlayerTrendsPage() {
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<PlayerPosition>('all');
  const resultsRef = useRef<HTMLDivElement>(null);
  const positionAnimation = useRef<Animation | null>(null);
  const {
    data,
    loading: isLoading,
    error,
    reload,
  } = usePlayerResource('trends', PlayerApis.getPlayerTrends);
  const groups = useMemo(() => {
    const filtered = filterPlayers(data ?? [], search, position);
    return playerPositionTypes
      .map((type) => ({
        type,
        players: filtered.filter((player) => player.positionType === type),
      }))
      .filter(({ players }) => players.length > 0);
  }, [data, position, search]);
  const changePosition = (nextPosition: PlayerPosition) => {
    if (nextPosition === position) return;
    setPosition(nextPosition);

    positionAnimation.current?.cancel();
    positionAnimation.current = null;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    positionAnimation.current = resultsRef.current?.animate(
      [
        { opacity: 0.72, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 160, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    ) ?? null;
  };

  if (error) return <LoadErrorComponent onRetry={reload} />;
  if (isLoading) return <PlayerLoadingComponent />;
  if (!data?.length) return <NoDataComponent />;
  return (
    <LocaleConsumer componentName="PlayerTrendsPage">
      {(locale: any) => (
        <div className="page-container trends-page">
          <SquadNavigation />
          <PlayerFilterBar
            search={search}
            position={position}
            onSearch={setSearch}
            onPosition={changePosition}
          />
          <div className="trends-results" ref={resultsRef}>
            {groups.length === 0 && <PlayerFilterEmpty />}
            {groups.map(({ type, players }) => {
              return (
                <section key={type} className="trends-group">
                  <h2 style={{ color: getColorByPositionType(type) }}>
                    {locale[type]}
                  </h2>
                  <div className="trends-grid">
                    {players.map((player) => (
                      <article key={player.playerID} className="trend-card">
                        <Link
                          className="trend-player"
                          to={`/players-detail?id=${player.playerID}`}
                        >
                          <PlayerAvatar
                            playerID={player.playerID}
                            name={player.playerName}
                            size={100}
                          />
                          <div>
                            <span
                              style={{ color: getColorByPositionType(type) }}
                            >
                              {player.preferredposition1}
                            </span>
                            <strong>{player.playerName}</strong>
                          </div>
                        </Link>
                        <PlayerTrendChart data={player.trends} />
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </LocaleConsumer>
  );
}
