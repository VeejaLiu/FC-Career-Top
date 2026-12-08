import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { IconChevronDown } from '@douyinfe/semi-icons';
import { Button } from '@douyinfe/semi-ui';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import {
  careerRequest,
  careerUploadDate,
  type Career,
} from '../../service/CareerApis';
import { careerCopy } from '../CareerPage/copy';
import { careerMutationError } from '../CareerPage/ui-copy';

const loadCareers = () => careerRequest<Career[]>();

export default function ArchivedSaves() {
  const t = careerCopy();
  const { hash } = useLocation();
  const section = useRef<HTMLDetailsElement>(null);
  const { data, error, loading, reload } = useAsyncResource(
    loadCareers,
    true,
    true,
  );
  const [restoring, setRestoring] = useState<number>();
  const [restoreError, setRestoreError] = useState('');
  const pending = useRef(false);
  const archived = data?.filter((career) => career.is_archived) ?? [];
  useEffect(() => {
    window.addEventListener('fct-careers-updated', reload);
    return () => window.removeEventListener('fct-careers-updated', reload);
  }, [reload]);
  useEffect(() => {
    if (hash === '#archived-saves' && section.current) {
      section.current.open = true;
      section.current.scrollIntoView({ block: 'nearest' });
    }
  }, [hash]);

  async function restore(career: Career) {
    if (pending.current) return;
    pending.current = true;
    setRestoring(career.id);
    setRestoreError('');
    try {
      await careerRequest(`/${career.id}`, { archived: false });
      window.dispatchEvent(new Event('fct-careers-updated'));
    } catch (failure) {
      setRestoreError(careerMutationError(failure));
    } finally {
      pending.current = false;
      setRestoring(undefined);
    }
  }

  return (
    <details
      id="archived-saves"
      ref={section}
      className="settings-section settings-archive"
    >
      <summary className="settings-language-summary">
        <span>
          {t.archivedSaves}
          {data ? ` (${archived.length})` : ''}
        </span>
        {data?.[0] && (
          <span className="settings-archive-version">
            FC {data[0].game_version}
          </span>
        )}
        <IconChevronDown aria-hidden="true" />
      </summary>
      <div className="settings-archive-content">
        {loading && !data && <p role="status">{t.loading}</p>}
        {error && (
          <div role="alert" className="settings-load-error">
            {t.failed}
            <Button theme="borderless" onClick={reload}>
              {t.refresh}
            </Button>
          </div>
        )}
        {restoreError && <p role="alert">{restoreError}</p>}
        {data && archived.length === 0 && !error && (
          <p className="settings-archive-date">{t.noArchivedSaves}</p>
        )}
        {archived.length > 0 && (
          <ul className="settings-archive-list">
            {archived.map((career) => {
              const upload = careerUploadDate(career);
              return (
                <li key={career.id} className="settings-switch-row">
                  <div className="settings-archive-name">
                    <strong>{career.name}</strong>
                    {upload && (
                      <div className="settings-archive-date">
                        {t.last} ·{' '}
                        <time dateTime={upload.toISOString()}>
                          {upload.toLocaleString(
                            document.documentElement.lang,
                            {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            },
                          )}
                        </time>
                      </div>
                    )}
                  </div>
                  <Button
                    loading={restoring === career.id}
                    disabled={loading || restoring !== undefined}
                    onClick={() => void restore(career)}
                  >
                    {t.restore}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </details>
  );
}
