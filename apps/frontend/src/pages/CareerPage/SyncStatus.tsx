import { Button, Notification, Popover } from '@douyinfe/semi-ui';
import { IconInfoCircle } from '@douyinfe/semi-icons';
import { careerUiCopy } from './ui-copy';
import { currentLanguage, languages } from '../../common/language';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { activeCareer, Career } from '../../service/CareerApis';
import { careerCopy } from './copy';
import './career.css';
export function SyncStatus({
  career,
  onUpdate,
  onRestore,
  restoring = false,
}: {
  career?: Career;
  onUpdate?: (career: Career) => void;
  onRestore?: () => void;
  restoring?: boolean;
}) {
  const t = careerCopy(),
    navigate = useNavigate(),
    waiting = useRef<boolean | null>(null);
  const [data, setData] = useState(career),
    [error, setError] = useState(false);
  useEffect(() => {
    if (career) {
      setData(career);
      return;
    }
    let live = true;
    const load = () => {
      if (document.hidden) return;
      activeCareer()
        .then((c) => {
          if (live) {
            if (waiting.current === true && c.last_upload) {
              Notification.success({
                title: t.connected,
                content: `${c.name} · ${c.player_count} ${t.players}`,
                duration: 4,
              });
              navigate('/players');
            }
            waiting.current = !c.last_upload;
            setData(c);
            setError(false);
          }
        })
        .catch(() => {
          if (live) setError(true);
        });
    };
    load();
    const timer = setInterval(load, 5000);
    window.addEventListener('fct-snapshot-saved', load);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener('fct-snapshot-saved', load);
    };
  }, [career, navigate]);
  useEffect(() => {
    if (data) onUpdate?.(data);
  }, [data, onUpdate]);
  const language = languages[currentLanguage()].tag;
  const problem = data?.last_error;
  const hint =
    problem && /older snapshot|earlier save/i.test(problem)
      ? t.olderHint
      : problem && /archived/i.test(problem)
        ? t.archivedHint
        : t.failedHint;
  const last = data?.last_upload
    ? new Date(data.last_upload.replace(' ', 'T') + 'Z')
    : null;
  return (
    <section
      className={`career-sync ${problem || error ? 'has-error' : ''} ${data?.last_upload ? 'has-snapshot' : 'is-waiting'} ${data?.is_archived ? 'is-archived' : ''}`}
      aria-live="polite"
    >
      <div className="career-sync-identity">
        <span className="career-status-dot" />
        <strong className="career-sync-name" title={data?.name}>
          {data?.name || t.waiting}
        </strong>
        <h2>
          {problem
            ? t.error
            : data?.is_archived
              ? t.archive
              : data?.last_upload
                ? t.connected
                : t.waiting}
        </h2>
      </div>
      {error && <p role="alert">{t.failed}</p>}
      {data?.last_upload && (
        <dl className="career-metrics">
          <div>
            <dt>{t.date}</dt>
            <dd>{data.last_game_date || '—'}</dd>
          </div>
          <div>
            <dt>{t.players}</dt>
            <dd>{data.player_count}</dd>
          </div>
          <div>
            <dt>{t.last}</dt>
            <dd title={last!.toLocaleString(language)}>
              {last!.toLocaleString(language, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                ...(last!.getFullYear() !== new Date().getFullYear()
                  ? { year: 'numeric' }
                  : {}),
              })}
            </dd>
          </div>
        </dl>
      )}
      {data?.is_archived ? (
        <p className="career-note">{t.archivedHint}</p>
      ) : (
        !data?.last_upload && <p className="career-note">{t.pending}</p>
      )}
      {problem && <p role="alert">{hint}</p>}
      <div className="career-sync-footer">
        <Popover
          trigger="click"
          position="bottomLeft"
          content={
            <div className="career-help-content">
              <p>{t.stale}</p>
              <p>{careerUiCopy().reconnect}</p>
              <small>
                {t.script}: {data?.script_version || t.notRecorded}
              </small>
            </div>
          }
        >
          <Button
            theme="borderless"
            type="tertiary"
            icon={<IconInfoCircle />}
            aria-label={t.connectionHelp}
          />
        </Popover>
        {data?.is_archived ? (
          onRestore ? (
            <Button theme="solid" loading={restoring} onClick={onRestore}>
              {t.restore}
            </Button>
          ) : (
            <Link to="/settings#archived-saves">{t.restore} →</Link>
          )
        ) : data?.last_upload ? (
          <Link to="/players">{t.current} →</Link>
        ) : career ? (
          <Link className="career-setup-link" to="/get-started">
            {t.setup} →
          </Link>
        ) : null}
      </div>
      {!data?.is_archived &&
        data?.last_upload &&
        data.script_version !== '2026.10.17.1' && (
          <Link className="career-script-update" to="/get-started">
            {t.newer} →
          </Link>
        )}
    </section>
  );
}
