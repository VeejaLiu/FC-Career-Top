import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Select } from '@douyinfe/semi-ui';
import { IconPlus } from '@douyinfe/semi-icons';
import {
  Career,
  careerRequest,
  createCareer,
  chooseCareer,
  selectCareer,
} from '../../service/CareerApis';
import { getDefaultGameVersion } from '../../common/common';
import { careerCopy } from './copy';
import { CareerNameModal } from './CareerNameModal';
import './career.css';
export function CareerBar() {
  const t = careerCopy();
  const navigate = useNavigate();
  const switcher = useRef<Select>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [careers, setCareers] = useState<Career[]>([]),
    [id, setId] = useState(''),
    [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    let request = 0;
    const load = () => {
      const current = ++request;
      return Promise.all([careerRequest<Career[]>(), getDefaultGameVersion()])
        .then(([list, v]) => {
          if (!live || current !== request) return;
          const chosen = chooseCareer(list, v);
          if (chosen) selectCareer(v, chosen.id);
          setId(chosen ? String(chosen.id) : '');
          setCareers(list);
          setError('');
        })
        .catch(() => {
          if (live && current === request) setError(t.failed);
        });
    };
    void load();
    window.addEventListener('fct-careers-updated', load);
    return () => {
      window.removeEventListener('fct-careers-updated', load);
      live = false;
    };
  }, []);
  return (
    <div className="career-bar">
      <Select
        ref={switcher}
        aria-label={t.career}
        insetLabel={t.career}
        filter
        value={id}
        className="career-switcher"
        optionList={careers
          .filter((career) => !career.is_archived)
          .map((career) => ({
            value: String(career.id),
            label: career.name,
          }))}
        outerBottomSlot={
          <Button
            block
            theme="borderless"
            icon={<IconPlus />}
            onClick={() => {
              switcher.current?.close();
              setCreateOpen(true);
            }}
          >
            {t.create}
          </Button>
        }
        onChange={async (value) => {
          const nextId = String(value);
          selectCareer(await getDefaultGameVersion(), Number(nextId));
          window.location.reload();
        }}
      />
      {error && <span role="alert">{error}</span>}
      {createOpen && (
        <CareerNameModal
          kind="create"
          onCancel={() => setCreateOpen(false)}
          onSave={async (name) => {
            await createCareer(name);
            setCreateOpen(false);
            navigate('/get-started');
          }}
        />
      )}
    </div>
  );
}
