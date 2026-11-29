import { useEffect, useRef, useState } from 'react';
import { Banner, Button } from '@douyinfe/semi-ui';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import '../SettingsPage/SettingsPage.css';

type SandboxStatus = {
  status: string;
  validUntil: string | null;
  cancelAt: string | null;
  entitled: boolean;
  checkoutAllowed: boolean;
  checkoutEnabled?: boolean;
};

type Paddle = {
  Environment: { set: (environment: 'sandbox') => void };
  Initialize: (options: {
    token: string;
    eventCallback: (event: { name: string }) => void;
  }) => void;
  Checkout: { open: (options: { transactionId: string }) => void };
};

type BillingMode = 'sandbox' | 'live';
const profiles = {
  sandbox: {
    token: import.meta.env.VITE_PADDLE_SANDBOX_CLIENT_TOKEN,
    enabled: import.meta.env.VITE_PADDLE_SANDBOX_ENABLED === 'true',
    prefix: 'test_',
  },
  live: {
    token: import.meta.env.VITE_PADDLE_LIVE_CLIENT_TOKEN,
    enabled: import.meta.env.VITE_PADDLE_LIVE_CHECKOUT_ENABLED === 'true',
    prefix: 'live_',
  },
};
const subscribers = new Set<(event: { name: string }) => void>();
let paddleClient: { mode: BillingMode; promise: Promise<Paddle> } | undefined;

function loadPaddle(mode: BillingMode) {
  if (paddleClient?.mode === mode) return paddleClient.promise;
  if (paddleClient) return Promise.reject(new Error('Reload the page before switching billing environments'));
  const promise = new Promise<Paddle>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.async = true;
    function fail(error: unknown) {
      script.remove();
      reject(error);
    }
    script.onerror = () => fail(new Error('Could not load Paddle'));
    script.onload = () => {
      try {
        const paddle = (window as Window & { Paddle?: Paddle }).Paddle;
        if (!paddle) throw new Error('Could not load Paddle');
        if (mode === 'sandbox') paddle.Environment.set('sandbox');
        paddle.Initialize({
          token: profiles[mode].token,
          eventCallback: (event) => {
            for (const subscribe of subscribers) subscribe(event);
          },
        });
        resolve(paddle);
      } catch (error) {
        fail(error);
      }
    };
    document.head.append(script);
  }).catch((error) => {
    paddleClient = undefined;
    throw error;
  });
  paddleClient = { mode, promise };
  return promise;
}

async function billingRequest<T>(mode: BillingMode, path: string, method = 'GET'): Promise<T> {
  const response = await fetch(`/api/v1/billing/${mode}/${path}`, { method });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.message || 'Sandbox billing request failed');
  return result as T;
}

const loadSandboxStatus = () => billingRequest<SandboxStatus>('sandbox', 'status');
const loadLiveStatus = () => billingRequest<SandboxStatus>('live', 'status');
const statusLabels: Record<string, string> = {
  active: 'Active',
  none: 'No subscription',
  pending: 'Awaiting confirmation',
  past_due: 'Payment failed',
  refunded: 'Refunded',
  canceled: 'Canceled',
  paused: 'Paused',
  trialing: 'Trial',
  ineligible: 'Ineligible',
};

function BillingCheckout({ mode }: { mode: BillingMode }) {
  const sandbox = mode === 'sandbox';
  const { data, loading, error, reload } = useAsyncResource(
    sandbox ? loadSandboxStatus : loadLiveStatus,
    true,
    true,
  );
  const [opening, setOpening] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const inFlight = useRef(false);

  useEffect(() => {
    const onEvent = (event: { name: string }) => {
      if (event.name !== 'checkout.completed') return;
      setAwaitingConfirmation(true);
      reload();
    };
    subscribers.add(onEvent);
    // Paddle uses this page as its default payment link for sandbox checkouts.
    if ((sandbox || data?.checkoutEnabled) && new URLSearchParams(window.location.search).has('_ptxn')) {
      void loadPaddle(mode).catch(() => setCheckoutError('Could not load Paddle'));
    }
    return () => {
      subscribers.delete(onEvent);
    };
  }, [reload, sandbox, data?.checkoutEnabled, mode]);

  useEffect(() => {
    if (!awaitingConfirmation || data?.entitled) return;
    const interval = window.setInterval(reload, 2500);
    const timeout = window.setTimeout(
      () => setAwaitingConfirmation(false),
      30000,
    );
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [awaitingConfirmation, data?.entitled, reload]);

  async function checkout() {
    if (inFlight.current) return;
    inFlight.current = true;
    setOpening(true);
    setCheckoutError('');
    try {
      const paddle = await loadPaddle(mode);
      const { transactionId } = await billingRequest<{ transactionId: string }>(
        mode,
        'checkout',
        'POST',
      );
      paddle.Checkout.open({ transactionId });
    } catch (failure) {
      setCheckoutError(
        failure instanceof Error ? failure.message : 'Could not open checkout',
      );
    } finally {
      inFlight.current = false;
      setOpening(false);
    }
  }

  function date(value: string) {
    return new Date(value).toLocaleString(document.documentElement.lang);
  }

  return (
    <div className="page-container settings-page">
      <header className="settings-page-heading">
        <h1>{sandbox ? 'Paddle sandbox' : 'Subscription'}</h1>
        <p>
          FC Career Top · USD $10 per year · automatically renews
          {sandbox ? ' · test payments only' : ' · multiple active saves and player photos'}
        </p>
      </header>
      <section
        className="settings-section"
        aria-labelledby="sandbox-billing-heading"
      >
        <div className="settings-section-heading">
          <h2 id="sandbox-billing-heading">Subscription</h2>
        </div>
        {error && (
          <Banner
            type="danger"
            description="Could not load subscription."
          />
        )}
        {checkoutError && <Banner type="danger" description={checkoutError} />}
        {awaitingConfirmation && !data?.entitled && (
          <p role="status">
            Checkout completed. Waiting for server confirmation.
          </p>
        )}
        {data && (
          <dl className="settings-details">
            <div className="settings-detail-row">
              <dt>Status</dt>
              <dd>{statusLabels[data.status] || data.status}</dd>
            </div>
            <div className="settings-detail-row">
              <dt>{sandbox ? 'Sandbox entitlement' : 'Multiple active saves and player photos'}</dt>
              <dd>{data.entitled ? 'Enabled' : 'Disabled'}</dd>
            </div>
            {data.validUntil && (
              <div className="settings-detail-row">
                <dt>Period end</dt>
                <dd>{date(data.validUntil)}</dd>
              </div>
            )}
            {data.cancelAt && (
              <div className="settings-detail-row">
                <dt>Scheduled cancellation</dt>
                <dd>{date(data.cancelAt)}</dd>
              </div>
            )}
          </dl>
        )}
        <div className="settings-dialog-actions">
          <Button onClick={reload} loading={loading}>
            Refresh status
          </Button>
          {data?.checkoutAllowed && (sandbox || data.checkoutEnabled) && !error && (
            <Button
              theme="solid"
              onClick={() => void checkout()}
              loading={opening}
              disabled={loading || awaitingConfirmation}
            >
              {sandbox ? 'Open sandbox checkout' : 'Subscribe'}
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}

export default function BillingPage({ mode = 'sandbox' }: { mode?: BillingMode }) {
  const profile = profiles[mode];
  return profile.enabled && typeof profile.token === 'string' && profile.token.startsWith(profile.prefix) ? (
    <BillingCheckout mode={mode} />
  ) : (
    <div className="page-state">Checkout is unavailable.</div>
  );
}
