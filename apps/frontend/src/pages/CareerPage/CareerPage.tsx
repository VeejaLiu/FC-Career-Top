import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banner, Button, Dropdown, Spin } from '@douyinfe/semi-ui';
import { IconMore, IconPlus } from '@douyinfe/semi-icons';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import {
  careerRequest,
  careerUploadDate,
  chooseCareer,
  createCareer,
  selectCareer,
  type Career,
} from '../../service/CareerApis';
import { CareerNameModal } from './CareerNameModal';
import { careerCopy } from './copy';
import { careerMutationError, careerUiCopy } from './ui-copy';
import './career.css';

const listCareers = () => careerRequest<Career[]>();

export default function CareerPage() {
  const t = careerCopy();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsyncResource(
    listCareers,
    true,
    true,
  );
  const [nameForm, setNameForm] = useState<'create' | Career | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Career>();
  const archiveDialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [actionError, setActionError] = useState('');
  const careers = data ?? [];
  const active = careers.filter((career) => !career.is_archived);
  const current = chooseCareer(careers, careers[0]?.game_version)?.id;

  useEffect(() => {
    window.addEventListener('fct-careers-updated', reload);
    return () => window.removeEventListener('fct-careers-updated', reload);
  }, [reload]);

  useLayoutEffect(() => {
    const dialog = archiveDialog.current;
    if (!archiveTarget || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [archiveTarget]);

  function updateCareers() {
    window.dispatchEvent(new Event('fct-careers-updated'));
  }

  function open(career: Career, destination: string) {
    selectCareer(career.game_version, career.id);
    updateCareers();
    navigate(destination);
  }

  async function saveName(name: string) {
    if (nameForm === 'create') {
      await createCareer(name);
      navigate('/get-started');
    } else if (nameForm) {
      await careerRequest(`/${nameForm.id}`, { name });
      updateCareers();
    }
    setNameForm(null);
  }

  async function archiveCareer(career: Career) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setActionError('');
    try {
      await careerRequest(`/${career.id}`, { archived: true });
      if (career.id === current) {
        const next = chooseCareer(
          active.filter((item) => item.id !== career.id),
          career.game_version,
        );
        if (next) selectCareer(career.game_version, next.id);
      }
      setArchiveTarget(undefined);
      updateCareers();
    } catch (error) {
      setActionError(careerMutationError(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function renderRows(rows: Career[]) {
    return (
      <ul className="career-save-list">
        {rows.map((career) => {
          const upload = careerUploadDate(career);
          return (
            <li className="career-save-row" key={career.id}>
              <div className="career-save-info">
                <div className="career-save-name">
                  <strong>{career.name}</strong>
                  {career.id === current && (
                    <span className="career-save-current">{t.currentSave}</span>
                  )}
                </div>
                <div className="career-save-meta">
                  {upload ? (
                    <>
                      {t.last} ·{' '}
                      <time dateTime={upload.toISOString()}>
                        {upload.toLocaleString(document.documentElement.lang, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </time>
                    </>
                  ) : (
                    t.pendingConnection
                  )}
                </div>
              </div>
              <div className="career-save-actions">
                <Button
                  onClick={() =>
                    open(career, upload ? '/players' : '/get-started')
                  }
                >
                  {upload ? t.openSave : t.setup}
                </Button>
                <Dropdown
                  trigger="click"
                  position="bottomRight"
                  render={
                    <Dropdown.Menu>
                      <Dropdown.Item onClick={() => setNameForm(career)}>
                        {t.rename}
                      </Dropdown.Item>
                      <Dropdown.Item
                        onClick={() => {
                          setActionError('');
                          setArchiveTarget(career);
                        }}
                      >
                        {t.archive}
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  }
                >
                  <Button
                    theme="borderless"
                    type="tertiary"
                    icon={<IconMore />}
                    disabled={busy || loading}
                    aria-label={`${t.manage}: ${career.name}`}
                  />
                </Dropdown>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="page-container career-page career-saves">
      <div className="career-section-heading career-page-heading">
        <h1>{t.title}</h1>
        <Button
          theme="solid"
          icon={<IconPlus />}
          onClick={() => setNameForm('create')}
        >
          {t.create}
        </Button>
      </div>
      {error && (
        <Banner
          type="danger"
          description={
            <>
              {t.failed}{' '}
              <Button theme="borderless" onClick={reload}>
                {t.refresh}
              </Button>
            </>
          }
        />
      )}
      {actionError && !archiveTarget && (
        <Banner type="danger" description={actionError} />
      )}
      {loading && !data && (
        <div className="career-loading" role="status" aria-label={t.loading}>
          <Spin size="large" />
        </div>
      )}
      {data &&
        (active.length ? (
          renderRows(active)
        ) : (
          <p className="career-empty">{t.noActiveSaves}</p>
        ))}
      {nameForm && (
        <CareerNameModal
          kind={nameForm === 'create' ? 'create' : 'rename'}
          initialName={nameForm === 'create' ? '' : nameForm.name}
          onSave={saveName}
          onCancel={() => setNameForm(null)}
        />
      )}
      {archiveTarget && (
        <dialog
          ref={archiveDialog}
          className="career-name-modal"
          aria-labelledby="career-archive-title"
          aria-describedby="career-archive-description"
          onCancel={(event) => {
            event.preventDefault();
            if (!pending.current) setArchiveTarget(undefined);
          }}
        >
          <div className="career-name-modal-heading">
            <h2 id="career-archive-title">{t.archive}</h2>
          </div>
          <p>
            <strong>{archiveTarget.name}</strong>
          </p>
          <p id="career-archive-description">{careerUiCopy().archiveHint}</p>
          {actionError && (
            <p className="career-form-error" role="alert">
              {actionError}
            </p>
          )}
          <div className="career-name-modal-actions">
            <Button
              htmlType="button"
              disabled={busy}
              onClick={() => {
                if (!pending.current) setArchiveTarget(undefined);
              }}
            >
              {t.cancel}
            </Button>
            <Button
              htmlType="button"
              theme="solid"
              type="warning"
              loading={busy}
              onClick={() => void archiveCareer(archiveTarget)}
            >
              {t.archive}
            </Button>
          </div>
        </dialog>
      )}
    </div>
  );
}
