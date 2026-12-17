import { SquadNavigation } from '../../components/layout/SquadNavigation';
import * as React from 'react';
import {
  LocaleConsumer,
  Select,
  Space,
  Table,
  Tooltip,
} from '@douyinfe/semi-ui';
import { Link } from 'react-router-dom';
import { PlayerApis, PlayerOverall } from '../../service/PlayerApis.ts';
import {
  getColorByOverallRating,
  getColorByPositionType,
} from '../../common/player-helper.ts';
import {
  LoadErrorComponent,
  PlayerLoadingComponent,
  NoDataComponent,
} from '../../components/Other.tsx';
import { IconActivity, IconSortStroked } from '@douyinfe/semi-icons';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { MobilePlayerCard } from './MobilePlayerCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { comparePlayerPosition } from '../../common/player-sort';
import './PlayerListPage.css';
import { usePlayerResource } from '../../hooks/usePlayerResource';
import { StarIcon } from '../../common/icons.tsx';
import { PlayerFilterBar, PlayerFilterEmpty } from '../../components/PlayerFilterBar';
import { filterPlayers, type PlayerPosition } from '../../common/player-filters';

const PlayerListColumn = (localeData: any) => [
  {
    title: localeData.name,
    dataIndex: 'playerName',
    render: (text: string, record: PlayerOverall, index: number) => {
      return (
        <div className="flex items-center">
          <div className="mr-2">
            <PlayerAvatar playerID={record.playerID} name={record.playerName} />
          </div>
          <Link
            className="player-name-link"
            to={`/players-detail?id=${record.playerID}`}
          >
            <div className="text-gray-700">{record.playerName}</div>
          </Link>
        </div>
      );
    },
  },
  {
    title: localeData.age,
    dataIndex: 'age',
    width: '128px',
    sorter: (a: PlayerOverall, b: PlayerOverall) => a.age - b.age,
    render: (text: string, record: PlayerOverall, index: number) => {
      return <span className="tabular-nums">{record.age}</span>;
    },
  },
  {
    title: localeData.position,
    dataIndex: 'position1',
    defaultSortOrder: 'ascend',
    sorter: comparePlayerPosition,
    width: '128px',
    render: (text: string, record: PlayerOverall) => {
      const color = getColorByPositionType(record.positionType);
      return (
        <div className="h-full w-full">
          <div style={{ color }}>
            {record.position1}
          </div>
          <div>
            {[record.position2, record.position3, record.position4].map(
              (position, index) => {
                if (position) {
                  return (
                    <span key={index} className="text-sm mr-2 text-gray-400">
                      {position}
                    </span>
                  );
                }
                return null;
              },
            )}
          </div>
        </div>
      );
    },
  },
  {
    title: localeData.SkillMovesAndWeakFoot,
    dataIndex: 'skillMove',
    render: (text: string, record: PlayerOverall, index: number) => {
      const skillMoves = (record?.skillMoves || 0) + 1;
      const weakFoot = record?.weakFootAbilityTypeCode || 0;
      return (
        <div>
          <div
            className={'flex items-center'}
            title={localeData.SkillMovesTooltip}
          >
            <span
              className={`w-3 text-right tabular-nums`}
            >
              {skillMoves}
            </span>
            <StarIcon classname={'app-rating-star h-6'} />
            <span className={'text-gray-400 text-sm ml-1'}>
              {localeData.SkillMoves}
            </span>
          </div>
          <div
            className={'flex items-center'}
            title={localeData.WeakFootTooltip}
          >
            <span
              className={`w-3 text-right tabular-nums`}
            >
              {weakFoot}
            </span>
            <StarIcon classname="app-rating-star h-6" />
            <span className={'text-gray-400 text-sm ml-1'}>
              {localeData.WeakFoot}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    title: localeData.overall,
    dataIndex: 'overallRating',
    sorter: (a: PlayerOverall, b: PlayerOverall) =>
      a.overallRating - b.overallRating,
    render: (text: string, record: PlayerOverall, index: number) => {
      return (
        <Space vertical={false}>
          <span
            style={{
              color: getColorByOverallRating(record.overallRating),
            }}
            className={'font-medium tabular-nums'}
          >
            {record.overallRating}
          </span>
        </Space>
      );
    },
  },
  {
    title: localeData.potential,
    dataIndex: 'potential',
    sorter: (a: PlayerOverall, b: PlayerOverall) => a.potential - b.potential,
    render: (text: string, record: PlayerOverall, index: number) => {
      return (
        <div
          style={{
            minWidth: '120px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              color:
                record.potential > record.overallRating
                  ? getColorByOverallRating(record.potential)
                  : 'darkgray',
            }}
            className={'font-medium tabular-nums'}
          >
            {record.potential}
          </span>
          {record.potential === record.overallRating ? (
            <Tooltip content={`${localeData.overall} = ${localeData.potential}`}>
              <span
                style={{
                  marginLeft: '12px',
                  color: 'var(--app-position-defence)',
                  display: 'inline-flex',
                }}
              >
                <IconActivity size={'extra-large'} />
              </span>
            </Tooltip>
          ) : null}
        </div>
      );
    },
  },
];

type SortField =
  | 'position'
  | 'playerName'
  | 'age'
  | 'overallRating'
  | 'potential';

function PlayerListPage(): React.ReactElement {
  const {
    data: players,
    loading: isLoading,
    error,
    reload,
  } = usePlayerResource('players', PlayerApis.getPlayerList);
  const data = React.useMemo(() => players || [], [players]);
  const [searchValue, setSearchValue] = React.useState('');
  const [position, setPosition] = React.useState<PlayerPosition>('all');
  const [sortField, setSortField] = React.useState<SortField>('position');
  const isCompact = useMediaQuery('(max-width: 1023px)');

  const filteredData = React.useMemo(
    () =>
      filterPlayers(data, searchValue, position)
        .sort((a, b) => {
          if (sortField === 'position') return comparePlayerPosition(a, b);
          if (sortField === 'playerName')
            return a.playerName.localeCompare(b.playerName);
          if (sortField === 'age') return a.age - b.age;
          return b[sortField] - a[sortField] || comparePlayerPosition(a, b);
        }),
    [data, position, searchValue, sortField],
  );

  return error ? (
    <LoadErrorComponent onRetry={reload} />
  ) : isLoading ? (
    <PlayerLoadingComponent />
  ) : data.length === 0 ? (
    <NoDataComponent />
  ) : (
    <LocaleConsumer componentName="PlayerListTable">
      {(locale: any) => (
        <section className="page-container player-list-page">
          <SquadNavigation />
          <PlayerFilterBar
            search={searchValue}
            position={position}
            onSearch={setSearchValue}
            onPosition={setPosition}
            sort={isCompact && (
              <Select
                className="player-list-sort"
                aria-label={locale.sort}
                prefix={<IconSortStroked />}
                value={sortField}
                onChange={(value) => setSortField(value as SortField)}
                optionList={[
                  { value: 'position', label: locale.position },
                  { value: 'playerName', label: locale.name },
                  { value: 'age', label: locale.age },
                  { value: 'overallRating', label: locale.overall },
                  { value: 'potential', label: locale.potential },
                ]}
              />
            )}
          />
          {filteredData.length === 0 ? (
            <PlayerFilterEmpty />
          ) : isCompact ? (
            <div className="player-mobile-list">
              {filteredData.map((player) => (
                <MobilePlayerCard
                  key={player.playerID}
                  player={player}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <Table
              sticky={{ top: 67 }}
              columns={PlayerListColumn(locale)}
              dataSource={filteredData}
              rowKey="playerID"
              pagination={false}
              size="small"
              scroll={{ x: 960 }}
            />
          )}
        </section>
      )}
    </LocaleConsumer>
  );
}

export default PlayerListPage;
