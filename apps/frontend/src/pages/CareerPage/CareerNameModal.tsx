import { useRef, useState } from 'react';
import { Input, Modal } from '@douyinfe/semi-ui';
import { careerCopy } from './copy';
import { careerMutationError, careerUiCopy } from './ui-copy';

export function CareerNameModal({
  kind,
  initialName = '',
  onSave,
  onCancel,
}: {
  kind: 'create' | 'rename';
  initialName?: string;
  onSave: (name: string) => Promise<void>;
  onCancel: () => void;
}) {
  const t = careerCopy();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const input = useRef<React.ElementRef<typeof Input>>(null);
  async function save() {
    if (pending.current) return;
    if (!name.trim()) {
      setError(careerUiCopy().nameRequired);
      input.current?.focus();
      return;
    }
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await onSave(name.trim());
    } catch (e) {
      setError(careerMutationError(e));
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      title={kind === 'create' ? t.create : t.rename}
      visible
      centered
      width={420}
      style={{ maxWidth: 'calc(100vw - 32px)' }}
      className="career-name-modal"
      okText={kind === 'create' ? t.create : t.save}
      cancelText={t.cancel}
      confirmLoading={busy}
      cancelButtonProps={{ disabled: busy }}
      maskClosable={!busy}
      closeOnEsc={!busy}
      closable={!busy}
      onOk={() => void save()}
      onCancel={() => {
        if (!pending.current) onCancel();
      }}
    >
      <label className="career-field-label" htmlFor="career-name">
        {t.name}
      </label>
      <Input
        id="career-name"
        name="careerName"
        ref={input}
        autoFocus
        autoComplete="off"
        maxLength={80}
        disabled={busy}
        value={name}
        validateStatus={error ? 'error' : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? 'career-name-error' : undefined}
        onChange={(value) => {
          setName(value);
          setError('');
        }}
        onEnterPress={() => void save()}
      />
      {error && (
        <p className="career-form-error" id="career-name-error" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}
