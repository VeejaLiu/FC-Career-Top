import { appearanceChangeEvent, isDarkAppearance } from '../../common/appearance';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@douyinfe/semi-ui';
import axios from 'axios';
import { BACKEND_URL } from '../../constant';
import { setToken } from '../../common/common';
import { currentLanguage, languages } from '../../common/language';
import { loginDestination } from '../../common/login-destination';
import { googleCopy } from './google-copy';
import './GoogleLogin.css';

type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    nonce: string;
    callback: (response: { credential: string }) => void;
    auto_select: boolean;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      type: string;
      theme: string;
      size: string;
      text: string;
      width: number;
      locale: string;
    },
  ) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}
let library: Promise<GoogleIdentity> | undefined;
function loadGoogle() {
  if (window.google?.accounts.id)
    return Promise.resolve(window.google.accounts.id);
  if (!library) {
    library = new Promise<GoogleIdentity>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      const timer = window.setTimeout(() => {
        script.remove();
        library = undefined;
        reject(new Error('Google load timeout'));
      }, 15000);
      script.onload = () => {
        window.clearTimeout(timer);
        if (window.google?.accounts.id) resolve(window.google.accounts.id);
        else {
          script.remove();
          library = undefined;
          reject(new Error('Google unavailable'));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        library = undefined;
        reject(new Error('Google load failed'));
      };
      document.head.appendChild(script);
    });
  }
  return library;
}

export function GoogleLoginComponent({
  linkAccount = false,
}: {
  linkAccount?: boolean;
}) {
  const copy = googleCopy();
  const buttonLocale = languages[currentLanguage()].tag;
  const button = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signIn = useCallback(
    async function signIn(credential: string, nonce: string) {
      if (inFlight.current) return;
      inFlight.current = true;
      setBusy(true);
      setError('');
      try {
        const { data } = await axios.post(
          `${BACKEND_URL}/api/v1/user/google`,
          {
            credential,
            nonce,
          },
          linkAccount ? { headers: { 'X-Link-Account': '1' } } : undefined,
        );
        if (!data.success) throw new Error(copy.failure);
        setToken();
        if (linkAccount) window.location.reload();
        else window.location.assign(loginDestination());
      } catch (error) {
        setError(
          axios.isAxiosError(error) &&
            error.response?.data?.code ===
              'GOOGLE_EXISTING_EMAIL_LOGIN_REQUIRED'
            ? copy.existingEmail
            : copy.failure,
        );
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [copy.failure, copy.existingEmail, linkAccount],
  );

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    let buttonObserver: MutationObserver | undefined;
    let retryTimer: number | undefined;
    let renderTimer: number | undefined;
    let retries = 0;
    let removeThemeListener: (() => void) | undefined;
    const controller = new AbortController();
    setReady(false);
    setLoading(true);
    setError('');
    if (button.current) button.current.replaceChildren();
    async function initialize() {
      try {
        const [{ data }, google] = await Promise.all([
          axios.get(`${BACKEND_URL}/api/v1/user/google/challenge`, {
            signal: controller.signal,
            timeout: 8000,
          }),
          loadGoogle(),
        ]);
        if (cancelled || !button.current) return;
        const { clientId, nonce } = data?.data ?? {};
        if (!data?.success || typeof clientId !== 'string' || !clientId ||
            typeof nonce !== 'string' || !nonce) {
          throw new Error('Missing Google sign-in configuration');
        }
        google.initialize({
          client_id: clientId,
          nonce,
          auto_select: false,
          callback: ({ credential }) => {
            if (!cancelled) void signIn(credential, nonce);
          },
        });
        const element = button.current;
        let renderedWidth = 0;
        let renderedTheme: string | undefined;
        const render = () => {
          if (cancelled) return;
          const width = Math.max(120, Math.min(400, element.clientWidth));
          const theme = isDarkAppearance() ? 'outline_dark' : 'outline';
          if (width === renderedWidth && theme === renderedTheme) return;
          renderedWidth = width;
          renderedTheme = theme;
          element.replaceChildren();
          google.renderButton(element, {
            type: 'standard',
            theme,
            size: 'large',
            text: 'continue_with',
            width,
            locale: buttonLocale,
          });
        };
        const checkButton = () => {
          if (cancelled || !element.querySelector('iframe')) return;
          window.clearTimeout(renderTimer);
          buttonObserver?.disconnect();
          setReady(true);
          setLoading(false);
        };
        buttonObserver = new MutationObserver(checkButton);
        buttonObserver.observe(element, { childList: true, subtree: true });
        renderTimer = window.setTimeout(() => {
          buttonObserver?.disconnect();
          observer?.disconnect();
          removeThemeListener?.();
          element.replaceChildren();
          setLoading(false);
          if (linkAccount) setError(copy.unavailable);
        }, 8000);
        render();
        checkButton();
        observer = new ResizeObserver(render);
        observer.observe(element);
        window.addEventListener(appearanceChangeEvent, render);
        removeThemeListener = () => window.removeEventListener(appearanceChangeEvent, render);
      } catch (failure) {
        if (cancelled) return;
        window.clearTimeout(renderTimer);
        buttonObserver?.disconnect();
        const status = axios.isAxiosError(failure) ? failure.response?.status : undefined;
        if (!linkAccount && retries < 1 && axios.isAxiosError(failure) &&
            (status === undefined || status === 502 || status === 504)) {
          retries += 1;
          retryTimer = window.setTimeout(() => void initialize(), 2000);
          return;
        }
        setLoading(false);
        if (linkAccount) setError(copy.unavailable);
      }
    }
    void initialize();
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(retryTimer);
      window.clearTimeout(renderTimer);
      observer?.disconnect();
      buttonObserver?.disconnect();
      removeThemeListener?.();
    };
  }, [attempt, buttonLocale, copy.unavailable, linkAccount, signIn]);

  return (
    <div className="google-auth" hidden={!linkAccount && !ready && !error}>
      {!linkAccount && ready && (
        <div className="google-auth-divider">
          <span>{copy.or}</span>
        </div>
      )}
      <div
        ref={button}
        className={`google-auth-button${busy ? ' google-auth-busy' : ''}`}
      />
      {((linkAccount && loading) || busy) && <p role="status">{copy.loading}</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <Button onClick={() => setAttempt((n) => n + 1)}>{copy.retry}</Button>
        </div>
      )}
    </div>
  );
}

export function AuthPolicyLinks() {
  const copy = googleCopy();
  const language = currentLanguage();
  const localePrefix = language === 'en' ? '' : `/${language === 'zh' ? 'zh-cn' : language.toLowerCase()}`;
  const website = `https://www.fccareer.top${localePrefix}`;
  return (
    <div className="auth-policy-links">
      <a href="https://www.fccareer.top/pricing" target="_blank" rel="noopener noreferrer">
        {language === 'zh' ? '价格' : language === 'zh-TW' ? '價格' : 'Pricing'}
      </a>
      <a
        href={`${website}/privacy`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {copy.privacy}
      </a>
      <a
        href={`${website}/terms`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {copy.terms}
      </a>
      <a href="https://www.fccareer.top/refund" target="_blank" rel="noopener noreferrer">
        {language === 'zh' || language === 'zh-TW' ? '退款政策' : 'Refund policy'}
      </a>
    </div>
  );
}
