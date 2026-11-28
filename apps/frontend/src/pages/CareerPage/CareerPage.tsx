import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Banner,
  Button,
  Collapse,
  Dropdown,
  Modal,
  Spin,
} from '@douyinfe/semi-ui';
import { IconMore, IconPlus } from '@douyinfe/semi-icons';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import {
  careerRequest,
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
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [actionError, setActionError] = useState('');
  const careers = data ?? [];
  const active = careers.filter((career) => !career.is_archived);
  const archived = careers.filter((career) => career.is_archived);
  const current = chooseCareer(careers, careers[0]?.game_version)?.id;

  useEffect(() => {
    window.addEventListener('fct-careers-updated', reload);
    return () => window.removeEventListener('fct-careers-updated', reload);
  }, [reload]);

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

  async function setArchived(career: Career, archived: boolean) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setActionError('');
    try {
      await careerRequest(`/${career.id}`, { archived });
      if (archived && career.id === current) {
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
          const timestamp = career.last_upload?.replace(' ', 'T');
          const parsed =
            timestamp &&
            new Date(
              /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp)
                ? timestamp
                : timestamp + 'Z',
            );
          const upload =
            parsed && Number.isFinite(parsed.getTime()) ? parsed : null;
          return (
            <li className="career-save-row" key={career.id}>
              <div className="career-save-info">
                <div className="career-save-name">
                  <strong>{career.name}</strong>
                  {!career.is_archived && career.id === current && (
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
                  ) : career.is_archived ? null : (
                    t.pendingConnection
                  )}
                </div>
              </div>
              <div className="career-save-actions">
                {career.is_archived ? (
                  <Button
                    disabled={busy || loading}
                    onClick={() => void setArchived(career, false)}
                  >
                    {t.restore}
                  </Button>
                ) : (
                  <>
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
                  </>
                )}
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
      {archived.length > 0 && (
        <Collapse className="career-save-archive" keepDOM={false}>
          <Collapse.Panel
            header={`${t.archivedSaves} (${archived.length})`}
            itemKey="archive"
          >
            {renderRows(archived)}
          </Collapse.Panel>
        </Collapse>
      )}
      {nameForm && (
        <CareerNameModal
          kind={nameForm === 'create' ? 'create' : 'rename'}
          initialName={nameForm === 'create' ? '' : nameForm.name}
          onSave={saveName}
          onCancel={() => setNameForm(null)}
        />
      )}
      {archiveTarget && (
        <Modal
          title={t.archive}
          className="career-action-modal"
          visible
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
            if (!pending.current) setArchiveTarget(undefined);
          }}
          onOk={() => void setArchived(archiveTarget, true)}
        >
          <p>
            <strong>{archiveTarget.name}</strong>
          </p>
          <p>{careerUiCopy().archiveHint}</p>
          {actionError && (
            <p className="career-form-error" role="alert">
              {actionError}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
