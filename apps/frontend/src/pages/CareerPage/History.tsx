import { useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  LocaleConsumer,
  Select,
  Table,
} from '@douyinfe/semi-ui';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { careerUiCopy } from './ui-copy';
import { historyInRange, historyLocation } from './navigation';
import { currentLanguage } from '../../common/language';
import { featureLabel } from '../../constant/player-features';
import type { HistoryPoint } from '../../service/CareerApis';
import { PlayerTrendChart } from '../../components/PlayerTrendChart';
import { careerCopy } from './copy';
import './career.css';
const attributeLabels: Record<string, string> = Object.fromEntries([
  ['acceleration', 'Acceleration'],
  ['sprintspeed', 'SprintSpeed'],
  ['positioning', 'AttackingPosition'],
  ['finishing', 'Finishing'],
  ['shotpower', 'ShotPower'],
  ['longshots', 'LongShots'],
  ['volleys', 'Volleys'],
  ['penalties', 'Penalties'],
  ['vision', 'Vision'],
  ['crossing', 'Crossing'],
  ['freekickaccuracy', 'FKAccuracy'],
  ['shortpassing', 'ShortPass'],
  ['longpassing', 'LongPass'],
  ['curve', 'Curve'],
  ['agility', 'Agility'],
  ['balance', 'Balance'],
  ['reactions', 'Reactions'],
  ['ballcontrol', 'BallControl'],
  ['dribbling', 'Dribbling'],
  ['composure', 'Composure'],
  ['interceptions', 'Interceptions'],
  ['headingaccuracy', 'HeadingAccuracy'],
  ['defensiveawareness', 'DefensiveAwareness'],
  ['standingtackle', 'StandingTackle'],
  ['slidingtackle', 'SlidingTackle'],
  ['jumping', 'Jumping'],
  ['stamina', 'Stamina'],
  ['strength', 'Strength'],
  ['aggression', 'Aggression'],
  ['gkdiving', 'GKDiving'],
  ['gkhandling', 'GKHandling'],
  ['gkkicking', 'GKKicking'],
  ['gkpositioning', 'GKPositioning'],
  ['gkreflexes', 'GKReflexes'],
]);
const positions = [
  'GK',
  'SW',
  'RWB',
  'RB',
  'RCB',
  'CB',
  'LCB',
  'LB',
  'LWB',
  'RDM',
  'CDM',
  'LDM',
  'RM',
  'RCM',
  'CM',
  'LCM',
  'LM',
  'RAM',
  'CAM',
  'LAM',
  'RF',
  'CF',
  'LF',
  'RW',
  'RS',
  'ST',
  'LS',
  'LW',
];
const diff = (value: number | null) =>
  value == null ? '—' : `${value > 0 ? '+' : ''}${value}`;
const pretty = (value: unknown) => (value == null ? '—' : String(value));
export function History({ playerHistory }: { playerHistory: HistoryPoint[] }) {
  const t = careerCopy(),
    ui = careerUiCopy();
  const [params] = useSearchParams();
  const location = useLocation(),
    navigate = useNavigate();
  const [onlyChanges, setOnlyChanges] = useState(true);
  const all = historyInRange(playerHistory);
  const observed = historyInRange(all, {
    from: params.get('from'),
    to: params.get('to'),
  });
  const first = observed[0],
    last = observed[observed.length - 1];
  const from = first?.inGameDate,
    to = last?.inGameDate;
  function changeDate(key: 'from' | 'to', date: string) {
    const changes: Record<string, string | null> = {
      [key]: date,
    };
    if (key === 'from' && to && date > to) changes.to = date;
    if (key === 'to' && from && date < from) changes.from = date;
    navigate(historyLocation(location, changes), { replace: true });
  }
  function showAll() {
    navigate(historyLocation(location, { from: null, to: null }), {
      replace: true,
    });
  }
  const value = (h: HistoryPoint | undefined, key: string) =>
    key === 'overallrating'
      ? h?.overallRating
      : key === 'potential'
        ? h?.potential
        : h?.attributes?.[key];
  const keys = Array.from(
    new Set([
      'overallrating',
      'potential',
      ...Object.keys(first?.attributes || {}),
      ...Object.keys(last?.attributes || {}),
    ]),
  ).filter(
    (key) =>
      (value(first, key) != null || value(last, key) != null) &&
      (!onlyChanges || value(first, key) !== value(last, key)),
  );
  const render = (key: string, v: unknown) =>
    key.startsWith('preferredposition') && typeof v === 'number'
      ? positions[v] || String(v)
      : key === 'skillmoves' && typeof v === 'number'
        ? `${v + 1} ★`
        : key === 'play_styles' && typeof v === 'string'
          ? (() => {
              try {
                const styles: unknown = JSON.parse(v);
                return Array.isArray(styles)
                  ? styles
                      .filter((s): s is string => typeof s === 'string')
                      .map((style) =>
                        featureLabel(
                          style,
                          currentLanguage(),
                        ),
                      )
                      .join(', ') || '—'
                  : '—';
              } catch {
                return '—';
              }
            })()
          : pretty(v);
  return (
    <section id="career-history">
      <Card className="career-panel">
        <div className="career-section-heading">
          <h2>{t.history}</h2>
        </div>
        {all.length > 0 && (
          <>
            <div className="career-controls career-history-controls">
              <Select
                aria-label={t.from}
                insetLabel={t.from}
                className="career-date-select"
                value={from}
                placeholder={t.from}
                onChange={(value) => changeDate('from', String(value))}
                optionList={all.map((h) => ({
                  value: h.inGameDate,
                  label: h.inGameDate,
                }))}
              />
              <Select
                aria-label={t.to}
                insetLabel={t.to}
                className="career-date-select"
                value={to}
                placeholder={t.to}
                onChange={(value) => changeDate('to', String(value))}
                optionList={all.map((h) => ({
                  value: h.inGameDate,
                  label: h.inGameDate,
                }))}
              />
              {(params.get('from') || params.get('to')) && (
                <Button theme="borderless" type="tertiary" onClick={showAll}>
                  {t.all}
                </Button>
              )}
            </div>
            {observed.length > 0 ? (
              <>
                <PlayerTrendChart data={observed} detailed height={220} />
                <div className="career-history-table-heading">
                  <Checkbox
                    checked={onlyChanges}
                    onChange={(e) => setOnlyChanges(!!e.target.checked)}
                  >
                    {t.onlyChanges}
                  </Checkbox>
                </div>
                {(!first?.attributes || !last?.attributes) && (
                  <p className="career-note">{t.noHistory}</p>
                )}
                <LocaleConsumer componentName="PlayerDetailPage">
                  {(locale: any) => {
                    const label = (key: string) =>
                      key === 'overallrating'
                        ? t.overall
                        : key === 'potential'
                          ? t.pot
                          : locale.Attributes[attributeLabels[key]] ||
                            (key.startsWith('preferredposition')
                              ? `${t.position} ${key.slice(-1)}`
                              : (
                                  {
                                    skillmoves: locale.BasicInfo.Skills,
                                    weakfootabilitytypecode:
                                      locale.BasicInfo.WeakFoot,
                                    play_styles: 'PlayStyles',
                                  } as Record<string, string>
                                )[key]) ||
                            key;
                    return (
                      <Table
                        className="career-data-table career-history-table"
                        size="small"
                        pagination={false}
                        rowKey="key"
                        dataSource={keys.map((key) => ({
                          key,
                          label: label(key),
                        }))}
                        empty={all.length < 2 ? t.insufficient : t.noChanges}
                        columns={[
                          { title: t.field, dataIndex: 'label', width: '34%' },
                          {
                            title: from,
                            dataIndex: 'key',
                            width: '23%',
                            render: (key: string) =>
                              render(key, value(first, key)),
                          },
                          {
                            title: to,
                            dataIndex: 'key',
                            width: '23%',
                            render: (key: string) =>
                              render(key, value(last, key)),
                          },
                          {
                            title: t.difference,
                            dataIndex: 'key',
                            width: '20%',
                            render: (key: string) => {
                              const a = value(first, key),
                                b = value(last, key);
                              const delta =
                                !key.startsWith('preferredposition') &&
                                typeof a === 'number' &&
                                typeof b === 'number'
                                  ? b - a
                                  : null;
                              return (
                                <span
                                  className={
                                    delta != null && delta < 0
                                      ? 'career-negative'
                                      : delta === 0
                                        ? ''
                                        : 'career-delta'
                                  }
                                >
                                  {delta != null
                                    ? diff(delta)
                                    : a != null && b != null && a !== b
                                      ? '→'
                                      : '—'}
                                </span>
                              );
                            },
                          },
                        ]}
                      />
                    );
                  }}
                </LocaleConsumer>
              </>
            ) : (
              <p className="career-empty">{ui.noRange}</p>
            )}
          </>
        )}
        {!all.length && <p className="career-empty">{t.noHistory}</p>}
      </Card>
    </section>
  );
}
