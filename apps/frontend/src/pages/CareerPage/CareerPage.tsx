import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Banner,
  Button,
  Card,
  Checkbox,
  Collapse,
  Dropdown,
  Modal,
  Popover,
  Select,
  Spin,
  Tabs,
  Tooltip,
} from '@douyinfe/semi-ui';
import {
  IconInfoCircle,
  IconMore,
  IconPlus,
  IconRefresh,
} from '@douyinfe/semi-icons';
import { languageOptions } from '../../common/language-options';
import {
  normalizeLanguage,
  LANGUAGE_LOCAL_STORAGE_KEY,
} from '../../common/language';
import { getDefaultGameVersion } from '../../common/common';
import {
  activeCareer,
  careerRequest,
  selectCareer,
  type Summary,
  type CareerPlayer,
} from '../../service/CareerApis';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import { SyncStatus } from './SyncStatus';
import { careerCopy } from './copy';
import { careerUiCopy } from './ui-copy';
import { demoSummary } from './demo';
import { growthCard } from './share';
import { ComparePanel } from './ComparePanel';
import { PlayerIdentity } from './PlayerIdentity';
import { History } from './History';
import { WatchButton } from './WatchButton';
import { CareerNameModal } from './CareerNameModal';
import { careerHistoryHref, careerPeriod } from './navigation';
import './career.css';

const diff = (value: number | null) =>
  value == null ? '—' : `${value > 0 ? '+' : ''}${value}`;
type Pane = 'overview' | 'compare' | 'history' | 'share';
function paneFromHash(hash: string): Pane {
  return hash === '#career-history'
    ? 'history'
    : hash === '#career-compare'
      ? 'compare'
      : hash === '#career-share'
        ? 'share'
        : 'overview';
}

export default function CareerPage({ demo = false }: { demo?: boolean }) {
  const t = careerCopy(),
    ui = careerUiCopy();
  const location = useLocation(),
    navigate = useNavigate();
  const pane = paneFromHash(location.hash),
    period = careerPeriod(location.search);
  const [selected, setSelected] = useState<number[]>([]),
    [onlyWatch, setOnlyWatch] = useState(false);
  const [form, setForm] = useState<'create' | 'rename' | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false),
    [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [card, setCard] = useState(''),
    [sharePlayer, setSharePlayer] = useState('');
  const pendingWatches = useRef(new Set<number>());
  const [watchOverrides, setWatchOverrides] = useState<Record<number, boolean>>(
    {},
  );
  const [watchBusy, setWatchBusy] = useState<number[]>([]);
  const [demoWatches, setDemoWatches] = useState<number[]>(() => {
    try {
      const value: unknown = JSON.parse(
        sessionStorage.getItem('fct-demo-watch') || '[990000]',
      );
      return Array.isArray(value)
        ? value.filter(Number.isSafeInteger)
        : [990000];
    } catch {
      return [990000];
    }
  });
  const loader = useCallback(
    async () =>
      demo
        ? demoSummary(period)
        : careerRequest<Summary>(
            `/${(await activeCareer()).id}/summary?period=${period}`,
          ),
    [demo, period],
  );
  const { data, loading, error, reload } = useAsyncResource(loader, true, true);
  useEffect(() => {
    if (demo) return;
    const timer = setInterval(() => {
      if (!document.hidden) reload();
    }, 30000);
    return () => clearInterval(timer);
  }, [demo, reload]);
  useEffect(() => {
    if (!data) return;
    setWatchOverrides((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(
          ([id, watched]) =>
            data.players.find((p) => p.playerID === Number(id))?.watched !==
            watched,
        ),
      ),
    );
  }, [data]);
  function choosePane(next: Pane) {
    const query = new URLSearchParams(window.location.search);
    if (next === 'history' && data?.period !== careerPeriod(query.toString()))
      return;
    if (
      next === 'history' &&
      data &&
      !query.has('from') &&
      !query.has('to') &&
      query.get('historyRange') !== 'all'
    ) {
      if (data.start) query.set('from', data.start);
      else query.delete('from');
      if (data.end) query.set('to', data.end);
      else query.delete('to');
    }
    navigate({
      pathname: location.pathname,
      search: query.toString(),
      hash: `#career-${next}`,
    });
  }
  async function saveName(name: string) {
    if (form === 'create') {
      const result = await careerRequest<Summary['career']>('', { name });
      selectCareer(await getDefaultGameVersion(), result.id);
      window.dispatchEvent(new Event('fct-careers-updated'));
      setForm(null);
      navigate('/get-started');
    } else if (data) {
      await careerRequest(`/${data.career.id}`, { name });
      setForm(null);
      window.dispatchEvent(new Event('fct-careers-updated'));
      reload();
    }
  }
  async function archive() {
    if (!data || busy) return;
    setBusy(true);
    setActionError('');
    try {
      await careerRequest(`/${data.career.id}`, {
        archived: !data.career.is_archived,
      });
      setArchiveOpen(false);
      window.dispatchEvent(new Event('fct-careers-updated'));
      reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  }
  async function watch(player: CareerPlayer) {
    if (pendingWatches.current.has(player.playerID)) return;
    if (demo) {
      const next = demoWatches.includes(player.playerID)
        ? demoWatches.filter((id) => id !== player.playerID)
        : [...demoWatches, player.playerID];
      setDemoWatches(next);
      sessionStorage.setItem('fct-demo-watch', JSON.stringify(next));
      return;
    }
    pendingWatches.current.add(player.playerID);
    setWatchBusy([...pendingWatches.current]);
    setWatchOverrides((previous) => ({
      ...previous,
      [player.playerID]: !player.watched,
    }));
    setActionError('');
    try {
      await careerRequest(`/${data!.career.id}/watch`, {
        playerId: player.playerID,
        watched: !player.watched,
      });
      reload();
    } catch {
      setWatchOverrides((previous) => {
        const next = { ...previous };
        delete next[player.playerID];
        return next;
      });
      setActionError(t.failed);
    } finally {
      pendingWatches.current.delete(player.playerID);
      setWatchBusy([...pendingWatches.current]);
    }
  }
  const players =
    data?.players.map((p) => ({
      ...p,
      watched: demo
        ? demoWatches.includes(p.playerID)
        : (watchOverrides[p.playerID] ?? p.watched),
    })) || [];
  const current = players.filter((p) => !p.archived),
    visible = current.filter((p) => !onlyWatch || p.watched);
  const periodLabel =
    period === 'month' ? t.month : period === 'season' ? t.season : t.all;
  const changingPeriod = data?.period !== period;
  const ranking = (field: 'overallChange' | 'potentialChange') =>
    visible
      .filter((p) => p[field] != null)
      .sort((a, b) => (b[field] ?? 0) - (a[field] ?? 0))
      .slice(0, 5);
  const historyHref = (p: CareerPlayer) =>
    careerHistoryHref(p.playerID, demo, {
      from: p.baselineDate,
      to: p.observedOn,
    });
  useEffect(() => {
    if (pane !== 'share' || !data || loading || changingPeriod) return;
    try {
      setCard(growthCard(data, periodLabel, Number(sharePlayer) || undefined));
    } catch {
      setActionError(t.failed);
    }
  }, [pane, data, loading, changingPeriod, sharePlayer, periodLabel, t.failed]);
  return (
    <div className="page-container career-page">
      {demo && (
        <div className="career-demo-banner">
          <span>{t.demoNotice}</span>
          <div className="career-controls">
            <Select
              aria-label="Language"
              className="career-language"
              value={normalizeLanguage(
                localStorage.getItem(LANGUAGE_LOCAL_STORAGE_KEY) ||
                  navigator.language,
              )}
              optionList={languageOptions.map((l) => ({
                value: l.key,
                label: l.label,
              }))}
              onChange={(value) => {
                localStorage.setItem(LANGUAGE_LOCAL_STORAGE_KEY, String(value));
                window.location.reload();
              }}
            />
            <a href="/">{t.exit} →</a>
          </div>
        </div>
      )}
      <div className="career-section-heading career-page-heading">
        <div>
          <span className="career-eyebrow">FC CAREER TOP</span>
          <h1>{t.title}</h1>
        </div>
        <div className="career-controls">
          <Tooltip content={t.refresh}>
            <Button
              theme="borderless"
              type="tertiary"
              icon={<IconRefresh />}
              aria-label={t.refresh}
              loading={loading}
              onClick={reload}
            />
          </Tooltip>
          {!demo && (
            <>
              <Button
                theme="solid"
                icon={<IconPlus aria-hidden="true" />}
                aria-label={t.create}
                onClick={() => setForm('create')}
              >
                {t.create}
              </Button>
              <Dropdown
                trigger="click"
                position="bottomRight"
                render={
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => navigate('/get-started')}>
                      {t.setup}
                    </Dropdown.Item>
                    <Dropdown.Item
                      disabled={!data}
                      onClick={() => setForm('rename')}
                    >
                      {t.rename}
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item
                      disabled={!data || busy}
                      onClick={() =>
                        data?.career.is_archived
                          ? void archive()
                          : setArchiveOpen(true)
                      }
                    >
                      {data?.career.is_archived ? t.restore : t.archive}
                    </Dropdown.Item>
                  </Dropdown.Menu>
                }
              >
                <Button
                  theme="borderless"
                  type="tertiary"
                  icon={<IconMore />}
                  aria-label={t.manage}
                />
              </Dropdown>
            </>
          )}
        </div>
      </div>
      {error && <Banner type="danger" description={t.failed} />}
      {actionError && !archiveOpen && (
        <Banner type="danger" description={actionError} />
      )}
      {data && (
        <SyncStatus
          career={data.career}
          demo={demo}
          onRestore={() => void archive()}
          restoring={busy}
        />
      )}
      {form && (
        <CareerNameModal
          kind={form}
          initialName={form === 'rename' ? data?.career.name : ''}
          onSave={saveName}
          onCancel={() => setForm(null)}
        />
      )}
      <Modal
        title={t.archive}
        className="career-action-modal"
        visible={archiveOpen}
        centered
        width={420}
        style={{ maxWidth: 'calc(100vw - 32px)' }}
        okText={t.archive}
        cancelText={t.cancel}
        okType="warning"
        confirmLoading={busy}
        cancelButtonProps={{ disabled: busy }}
        maskClosable={!busy}
        closeOnEsc={!busy}
        closable={!busy}
        onCancel={() => {
          if (!busy) {
            setArchiveOpen(false);
            setActionError('');
          }
        }}
        onOk={() => void archive()}
      >
        <p>
          <strong>{data?.career.name}</strong>
        </p>
        <p>{ui.archiveHint}</p>
        {actionError && (
          <p className="career-form-error" role="alert">
            {actionError}
          </p>
        )}
      </Modal>
      {loading && !data && (
        <div className="career-loading" role="status" aria-label={t.loading}>
          <Spin size="large" />
        </div>
      )}
      {data && !!players.length && (
        <Tabs
          className="career-tabs"
          type="button"
          activeKey={pane}
          onChange={(key) => choosePane(key as Pane)}
          lazyRender={false}
          keepDOM
          tabPaneMotion={false}
        >
          {[
            { itemKey: 'overview', tab: t.overview },
            { itemKey: 'compare', tab: t.compareNav },
            { itemKey: 'history', tab: t.historyNav },
            { itemKey: 'share', tab: t.shareNav },
          ].map((item) => (
            <Tabs.TabPane
              key={item.itemKey}
              itemKey={item.itemKey}
              tab={item.tab}
              disabled={item.itemKey === 'history' && changingPeriod}
            >
              {pane === item.itemKey && (
                <>
                  {pane !== 'history' && (
                    <div className="career-section-heading career-period">
                      <div className="career-controls">
                        <Select
                          aria-label={t.change}
                          className="career-period-select"
                          insetLabel={pane === 'compare' ? t.change : undefined}
                          value={period}
                          optionList={[
                            { value: 'month', label: t.month },
                            { value: 'season', label: t.season },
                            { value: 'all', label: t.all },
                          ]}
                          onChange={(value) => {
                            setSharePlayer('');
                            setCard('');
                            const query = new URLSearchParams(location.search);
                            query.set('period', String(value));
                            query.delete('from');
                            query.delete('to');
                            query.delete('historyRange');
                            navigate(
                              {
                                pathname: location.pathname,
                                search: query.toString(),
                                hash: location.hash,
                              },
                              { replace: true },
                            );
                          }}
                        />
                        {pane === 'overview' && (
                          <Checkbox
                            checked={onlyWatch}
                            onChange={(e) => setOnlyWatch(!!e.target.checked)}
                          >
                            {t.watchOnly}
                          </Checkbox>
                        )}
                      </div>
                      <Popover
                        trigger="click"
                        position="bottomRight"
                        content={
                          <p className="career-help-content">{t.baseline}</p>
                        }
                      >
                        <Button
                          theme="borderless"
                          type="tertiary"
                          icon={<IconInfoCircle />}
                          aria-label={t.statsHelp}
                        />
                      </Popover>
                    </div>
                  )}
                  {changingPeriod && pane !== 'history' ? (
                    <div
                      className="career-loading"
                      role={loading ? 'status' : undefined}
                      aria-label={loading ? t.loading : undefined}
                    >
                      {loading ? (
                        <Spin size="large" />
                      ) : (
                        <Button onClick={reload}>{t.refresh}</Button>
                      )}
                    </div>
                  ) : (
                    <>
                      {pane === 'overview' && (
                        <>
                          <div className="career-grid">
                            {(
                              ['overallChange', 'potentialChange'] as const
                            ).map((field) => (
                              <Card className="career-panel" key={field}>
                                <h2>
                                  {field === 'overallChange'
                                    ? t.growth
                                    : t.potential}
                                </h2>
                                {ranking(field).length ? (
                                  <ol className="career-ranking">
                                    {ranking(field).map((p) => (
                                      <li key={p.playerID}>
                                        <Link
                                          className="career-player-name"
                                          to={historyHref(p)}
                                        >
                                          <PlayerIdentity player={p} />
                                        </Link>
                                        <div className="career-ranking-actions">
                                          <div className="career-rating-journey">
                                            <span>
                                              {(field === 'overallChange'
                                                ? p.overallRating
                                                : p.potential) - p[field]!}{' '}
                                              <span aria-hidden="true">→</span>
                                            </span>
                                            <b>
                                              {field === 'overallChange'
                                                ? p.overallRating
                                                : p.potential}
                                            </b>
                                            <strong
                                              className={
                                                p[field]! < 0
                                                  ? 'is-negative'
                                                  : p[field] === 0
                                                    ? 'is-neutral'
                                                    : ''
                                              }
                                            >
                                              {diff(p[field])}
                                            </strong>
                                          </div>
                                          <WatchButton
                                            player={p}
                                            loading={watchBusy.includes(
                                              p.playerID,
                                            )}
                                            onWatch={(p) => void watch(p)}
                                          />
                                        </div>
                                      </li>
                                    ))}
                                  </ol>
                                ) : (
                                  <p className="career-empty">
                                    {onlyWatch ? t.watchEmpty : t.insufficient}
                                  </p>
                                )}
                              </Card>
                            ))}
                          </div>
                          <p className="career-note career-range">
                            {data.start || t.all} → {data.end}
                          </p>
                        </>
                      )}
                      {pane === 'compare' && (
                        <ComparePanel
                          players={players}
                          selected={selected}
                          onSelect={setSelected}
                          onWatch={(p) => void watch(p)}
                          watchBusy={watchBusy}
                          demo={demo}
                          periodLabel={periodLabel}
                          range={{ from: data.start, to: data.end }}
                        />
                      )}
                      {pane === 'history' && (
                        <History data={data} demo={demo} />
                      )}
                      {pane === 'history' &&
                        players.some((p) => p.archived) && (
                          <Collapse className="career-departed" keepDOM={false}>
                            <Collapse.Panel
                              header={t.archivePlayers}
                              itemKey="departed"
                            >
                              <div className="career-controls">
                                {players
                                  .filter((p) => p.archived)
                                  .map((p) => (
                                    <Link key={p.playerID} to={historyHref(p)}>
                                      {p.playerName}
                                    </Link>
                                  ))}
                              </div>
                            </Collapse.Panel>
                          </Collapse>
                        )}
                      {pane === 'share' && (
                        <Card className="career-panel career-share-panel">
                          <div className="career-section-heading">
                            <Select
                              aria-label={t.cardScope}
                              insetLabel={t.cardScope}
                              className="career-share-select"
                              value={sharePlayer}
                              onChange={(value) =>
                                setSharePlayer(String(value))
                              }
                              optionList={[
                                { value: '', label: t.wholeSquad },
                                ...current
                                  .filter((p) => p.overallChange != null)
                                  .map((p) => ({
                                    value: String(p.playerID),
                                    label: p.playerName,
                                  })),
                              ]}
                            />
                            {card && (
                              <a
                                className="career-download"
                                href={card}
                                download="fc-career-growth.png"
                              >
                                {t.download} ↓
                              </a>
                            )}
                          </div>
                          {card ? (
                            <div className="career-share">
                              <img
                                src={card}
                                alt={t.preview}
                                width={1200}
                                height={900}
                              />
                            </div>
                          ) : (
                            <p className="career-empty">{t.insufficient}</p>
                          )}
                        </Card>
                      )}
                    </>
                  )}
                </>
              )}
            </Tabs.TabPane>
          ))}
        </Tabs>
      )}
    </div>
  );
}
