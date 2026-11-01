import { useEffect, useState } from 'react';
import { Select } from '@douyinfe/semi-ui';
import {
  Career,
  careerRequest,
  selectedCareer,
  selectCareer,
} from '../../service/CareerApis';
import { getDefaultGameVersion } from '../../common/common';
import { careerCopy } from './copy';
import './career.css';
export function CareerBar() {
  const t = careerCopy();
  const [careers, setCareers] = useState<Career[]>([]),
    [id, setId] = useState(''),
    [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    const load = () =>
      Promise.all([careerRequest<Career[]>(), getDefaultGameVersion()])
        .then(([list, v]) => {
          if (!live) return;
          const chosen =
            list.find((c) => String(c.id) === selectedCareer(v)) ||
            list.find((c) => c.is_legacy) ||
            list[0];
          if (!chosen) {
            setCareers([]);
            setId('');
            return;
          }
          selectCareer(v, chosen.id);
          setId(String(chosen.id));
          setCareers(list);
          setError('');
        })
        .catch(() => {
          if (live) setError(t.failed);
        });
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
        aria-label={t.career}
        insetLabel={t.career}
        filter
        value={id || undefined}
        className="career-switcher"
        optionList={careers.map((c) => ({
          value: String(c.id),
          label: `${c.name}${c.is_archived ? ` · ${t.archive}` : ''}`,
        }))}
        onChange={async (value) => {
          const nextId = String(value);
          selectCareer(await getDefaultGameVersion(), Number(nextId));
          window.location.reload();
        }}
      />
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
