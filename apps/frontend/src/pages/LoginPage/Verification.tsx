import { useEffect, useRef, useState } from 'react';

const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
type Widget = {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
};
let loading: Promise<Widget> | undefined;

function loadWidget() {
  return (loading ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script');
    script.src =
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      const api = (window as Window & { turnstile?: Widget }).turnstile;
      if (api) resolve(api);
      else reject();
    };
    script.onerror = () => {
      script.remove();
      reject();
    };
    document.head.appendChild(script);
  }).catch((error) => {
    loading = undefined;
    throw error;
  }));
}

export function useVerification(action: 'signup' | 'login') {
  const [required, setRequired] = useState(action === 'signup');
  const [token, setToken] = useState('');
  const [generation, setGeneration] = useState(0);
  const enabled = Boolean(sitekey && required);
  return {
    token: token || undefined,
    pending: enabled && !token,
    reset() {
      setRequired(true);
      setToken('');
      setGeneration((value) => value + 1);
    },
    widget: enabled ? (
      <Verification key={generation} action={action} onToken={setToken} />
    ) : null,
  };
}

function Verification({
  action,
  onToken,
}: {
  action: string;
  onToken: (value: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (failed) return;
    let active = true;
    let remove: (() => void) | undefined;
    const fail = () => {
      if (active) {
        onToken('');
        setFailed(true);
      }
    };
    const timer = setTimeout(fail, 15000);
    loadWidget()
      .then((api) => {
        clearTimeout(timer);
        if (!active || !container.current) return;
        const id = api.render(container.current, {
          sitekey,
          action,
          size: 'flexible',
          theme: 'auto',
          callback: (value: string) => active && onToken(value),
          'expired-callback': () => active && onToken(''),
          'error-callback': fail,
          'timeout-callback': fail,
        });
        remove = () => api.remove(id);
      })
      .catch(fail);
    return () => {
      active = false;
      clearTimeout(timer);
      remove?.();
    };
  }, [action, failed, onToken]);
  return failed ? (
    <button type="button" onClick={() => setFailed(false)}>
      {navigator.language.startsWith('zh')
        ? '验证失败，点击重试'
        : 'Verification failed. Retry'}
    </button>
  ) : (
    <div style={{ width: '100%' }} ref={container} />
  );
}
