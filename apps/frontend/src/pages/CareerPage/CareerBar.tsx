import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Select } from '@douyinfe/semi-ui';
import { IconPlus } from '@douyinfe/semi-icons';
import { type Career, createCareer, selectCareer } from '../../service/CareerApis';
import { careerCopy } from './copy';
import { CareerNameModal } from './CareerNameModal';
import './career.css';
export function CareerBar({
  compactLabel,
  careers,
  current,
  version,
  loadFailed,
  onCreated,
}: {
  compactLabel?: string;
  careers: Career[];
  current?: Career;
  version: number;
  loadFailed: boolean;
  onCreated: () => void;
}) {
  const compact = Boolean(compactLabel);
  const t = careerCopy();
  const navigate = useNavigate();
  const switcher = useRef<Select>(null);
  const [createOpen, setCreateOpen] = useState(false);
  return (
    <div className="career-bar account-sheet-field">
      {!compact && <span>{t.career}</span>}
      <Select
        ref={switcher}
        aria-label={compactLabel ?? t.career}
        filter
        placeholder={compact ? (loadFailed ? t.failed : compactLabel) : undefined}
        dropdownMatchSelectWidth={!compact}
        dropdownStyle={compact ? { minWidth: 200, maxWidth: '85vw' } : undefined}
        value={current ? String(current.id) : undefined}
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
        onChange={(value) => {
          const next = careers.find(
            (career) => !career.is_archived && String(career.id) === value,
          );
          if (!next || next.id === current?.id) return;
          selectCareer(version, next.id);
          window.location.reload();
        }}
      />
      {!compact && loadFailed && <span role="alert">{t.failed}</span>}
      {createOpen && (
        <CareerNameModal
          kind="create"
          onCancel={() => setCreateOpen(false)}
          onSave={async (name) => {
            await createCareer(name);
            setCreateOpen(false);
            onCreated();
            navigate('/get-started');
          }}
        />
      )}
    </div>
  );
}
