import { useEffect, useRef, useState } from 'react';
import { Card, LocaleConsumer, Select, Table } from '@douyinfe/semi-ui';
import type { CareerPlayer } from '../../service/CareerApis';
import { Link } from 'react-router-dom';
import { careerCopy } from './copy';
import { careerUiCopy } from './ui-copy';
import { WatchButton } from './WatchButton';
import { careerHistoryHref, type DateRange } from './navigation';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const attributes = [
  ['acceleration', 'Acceleration'],
  ['sprintspeed', 'SprintSpeed'],
  ['finishing', 'Finishing'],
  ['shortpassing', 'ShortPass'],
  ['dribbling', 'Dribbling'],
  ['standingtackle', 'StandingTackle'],
  ['stamina', 'Stamina'],
  ['gkreflexes', 'GKReflexes'],
] as const;
export function ComparePanel({
  players,
  selected,
  onSelect,
  onWatch,
  watchBusy,
  periodLabel,
  range,
}: {
  players: CareerPlayer[];
  selected: number[];
  onSelect: (ids: number[]) => void;
  onWatch: (player: CareerPlayer) => void;
  watchBusy: number[];
  periodLabel: string;
  range: DateRange;
}) {
  const t = careerCopy(),
    ui = careerUiCopy(),
    compact = useMediaQuery('(max-width: 640px)');
  const table = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const element =
      table.current?.querySelector<HTMLElement>('.semi-table-body');
    if (!element) {
      setOverflow(false);
      return;
    }
    const update = () =>
      setOverflow(element.scrollWidth > element.clientWidth + 1);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, [selected.length]);
  const chosen = selected
    .map((id) => players.find((p) => p.playerID === id))
    .filter((p): p is CareerPlayer => !!p);
  return (
    <section id="career-compare">
      <Card className="career-panel career-comparison">
        <div className="career-section-heading">
          <h2>
            {t.compareNav}{' '}
            <span className="career-count">{chosen.length} / 3</span>
          </h2>
        </div>
        <Select
          multiple
          filter
          max={3}
          showClear
          className="career-compare-picker"
          aria-label={t.compare}
          placeholder={t.compare}
          searchPlaceholder={t.search}
          value={selected}
          onChange={(value) =>
            onSelect(Array.isArray(value) ? value.map(Number) : [])
          }
          optionList={players
            .filter((p) => !p.archived)
            .map((p) => ({
              value: p.playerID,
              label: `${p.playerName} · ${p.position1}`,
            }))}
          emptyContent={ui.noMatches}
        />
        {chosen.length > 0 && (
          <LocaleConsumer componentName="PlayerDetailPage">
            {(locale: any) => {
              type Row = {
                key: string;
                label: string;
                value: (p: CareerPlayer) => number | null;
                delta?: boolean;
              };
              const rows: Row[] = [
                {
                  key: 'overall',
                  label: t.overall,
                  value: (p) => p.overallRating,
                },
                { key: 'potential', label: t.pot, value: (p) => p.potential },
                ...attributes.map(([key, label]) => ({
                  key,
                  label: locale.Attributes[label],
                  value: (p: CareerPlayer) =>
                    typeof p.attributes[key] === 'number'
                      ? (p.attributes[key] as number)
                      : null,
                })),
                {
                  key: 'growth',
                  label: t.change,
                  value: (p) => p.overallChange,
                  delta: true,
                },
              ];
              return (
                <>
                  {overflow && <p className="career-swipe">{ui.swipe}</p>}
                  <div ref={table}>
                    <Table<Row>
                      className="career-data-table career-comparison-table"
                      size="small"
                      pagination={false}
                      rowKey="key"
                      scroll={{ x: chosen.length === 3 ? 320 : 260 }}
                      dataSource={rows.filter(
                        (row) =>
                          row.key === 'growth' ||
                          chosen.some((p) => row.value(p) != null),
                      )}
                      columns={[
                        {
                          title: ui.abilities,
                          dataIndex: 'label',
                          width: compact ? 92 : 148,
                          fixed: 'left',
                          render: (label: string, row: Row) => (
                            <span className="career-attribute-label">
                              {label}
                              {row.delta && <small>{periodLabel}</small>}
                            </span>
                          ),
                        },
                        ...chosen.map((p) => ({
                          key: String(p.playerID),
                          align: 'center' as const,
                          title: (
                            <div className="career-compare-player">
                              <Link
                                title={p.playerName}
                                to={careerHistoryHref(p.playerID, range)}
                              >
                                {p.playerName}
                              </Link>
                              <small>{p.position1}</small>
                              <WatchButton
                                player={p}
                                loading={watchBusy.includes(p.playerID)}
                                onWatch={onWatch}
                              />
                            </div>
                          ),
                          render: (_: unknown, row: Row) => {
                            const value = row.value(p),
                              recorded = chosen
                                .map(row.value)
                                .filter((v): v is number => v != null);
                            const best =
                              recorded.length > 1 && new Set(recorded).size > 1
                                ? Math.max(...recorded)
                                : null;
                            return (
                              <span
                                className={`${value != null && value === best ? 'career-best' : ''} ${row.delta && value != null && value < 0 ? 'career-negative' : ''}`}
                                title={
                                  value == null ? t.notRecorded : undefined
                                }
                              >
                                {value == null
                                  ? '—'
                                  : `${row.delta && value > 0 ? '+' : ''}${value}`}
                              </span>
                            );
                          },
                        })),
                      ]}
                    />
                  </div>
                  <p className="career-missing-note">{ui.missing}</p>
                </>
              );
            }}
          </LocaleConsumer>
        )}
      </Card>
    </section>
  );
}
