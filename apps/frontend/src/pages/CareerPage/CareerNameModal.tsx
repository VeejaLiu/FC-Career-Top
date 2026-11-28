import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Input } from '@douyinfe/semi-ui';
import { IconClose } from '@douyinfe/semi-icons';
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
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<React.ElementRef<typeof Input>>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    input.current?.focus();
    return () => element.close();
  }, []);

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
    <dialog
      ref={dialog}
      className="career-name-modal"
      aria-labelledby="career-name-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending.current) onCancel();
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="career-name-modal-heading">
          <h2 id="career-name-title">
            {kind === 'create' ? t.create : t.rename}
          </h2>
          <Button
            htmlType="button"
            theme="borderless"
            type="tertiary"
            icon={<IconClose />}
            aria-label={t.cancel}
            disabled={busy}
            onClick={onCancel}
          />
        </div>
        <label className="career-field-label" htmlFor="career-name">
          {t.name}
        </label>
        <Input
          id="career-name"
          name="careerName"
          ref={input}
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
        />
        {error && (
          <p className="career-form-error" id="career-name-error" role="alert">
            {error}
          </p>
        )}
        <div className="career-name-modal-actions">
          <Button htmlType="button" disabled={busy} onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button htmlType="submit" theme="solid" loading={busy}>
            {kind === 'create' ? t.create : t.save}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
