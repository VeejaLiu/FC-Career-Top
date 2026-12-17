import { useEffect, useRef, useState } from 'react';
import { Banner, Button } from '@douyinfe/semi-ui';
import { currentLanguage } from '../../common/language';
import { proAccessCopy, ProSupportNote } from '../../components/ProAccessDialog';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import '../SettingsPage/SettingsPage.css';

type BillingStatus = {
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
    token: import.meta.env.VITE_PADDLE_LIVE_CHECKOUT_ENABLED === 'true'
      ? import.meta.env.VITE_PADDLE_LIVE_CLIENT_TOKEN : undefined,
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
    throw new Error(result.message || 'Billing request failed');
  return result as T;
}

const loadBillingStatus = () => billingRequest<BillingStatus>('sandbox', 'status');
const loadLiveStatus = () => billingRequest<BillingStatus>('live', 'status');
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
  const zh = currentLanguage() === 'zh';
  const copy = proAccessCopy();
  const labels: Record<string, string> = zh ? {
    none: '未订阅', active: '订阅中', pending: '等待确认', past_due: '付款失败',
    refunded: '已退款', canceled: '已取消', paused: '已暂停', trialing: '试用中', ineligible: '不适用',
  } : statusLabels;
  const { data, loading, error, reload } = useAsyncResource(
    sandbox ? loadBillingStatus : loadLiveStatus,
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
    // Paddle.js automatically opens _ptxn links. Check ownership before loading it.
    let disposed = false;
    if ((sandbox || data?.checkoutEnabled) && new URLSearchParams(window.location.search).has('_ptxn')) {
      const ids = new URLSearchParams(window.location.search).getAll('_ptxn');
      const id = ids[0];
      if (ids.length !== 1 || !/^txn_[a-z0-9]{26}$/.test(id)) {
        setCheckoutError('Invalid transaction');
      } else {
        void billingRequest<{ payment: string }>(mode, 'transactions/' + id)
          .then(({ payment }) => {
            if (!disposed && payment === 'pending') return loadPaddle(mode);
          })
          .catch(() => { if (!disposed) setCheckoutError('Could not open checkout'); });
      }
    }
    return () => {
      disposed = true;
      subscribers.delete(onEvent);
    };
  }, [reload, sandbox, data?.checkoutEnabled, mode]);

  useEffect(() => {
    if (!awaitingConfirmation) return;
    if (data?.entitled) {
      setAwaitingConfirmation(false);
      window.dispatchEvent(new Event('fct-player-scope-changed'));
      return;
    }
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
        <h1>{sandbox ? 'Paddle sandbox' : 'FC Career Top Pro'}</h1>
        <p>
          {sandbox ? 'USD $10 per year · test payments only' : copy.instructions}
        </p>
        {!sandbox && (
          <p>
            {zh ? '可通过 Paddle 收据中的链接取消续费，已付费权益保留至本期结束。' :
              'Cancel renewal from your Paddle receipt. Access continues through the paid period.'}
            {' '}<a href="https://www.fccareer.top/refund" target="_blank" rel="noopener noreferrer">
              {zh ? '退款政策' : 'Refund policy'}
            </a>
          </p>
        )}
      </header>
      <section
        className="settings-section"
        aria-labelledby="sandbox-billing-heading"
      >
        <div className="settings-section-heading">
          <h2 id="sandbox-billing-heading">{zh ? '订阅详情' : 'Subscription'}</h2>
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
            {zh ? '支付已完成，正在等待服务器确认。' : 'Checkout completed. Waiting for server confirmation.'}
          </p>
        )}
        {data && (
          <dl className="settings-details">
            <div className="settings-detail-row">
              <dt>{zh ? '订阅状态' : 'Status'}</dt>
              <dd>{labels[data.status] || data.status}</dd>
            </div>
            <div className="settings-detail-row">
              <dt>{sandbox ? 'Sandbox entitlement' : copy.saves + ' · ' + copy.photos}</dt>
              <dd>{data.entitled ? (zh ? '已启用' : 'Enabled') : (zh ? '未启用' : 'Disabled')}</dd>
            </div>
            {data.validUntil && (
              <div className="settings-detail-row">
                <dt>{zh ? '本期截止' : 'Period end'}</dt>
                <dd>{date(data.validUntil)}</dd>
              </div>
            )}
            {data.cancelAt && (
              <div className="settings-detail-row">
                <dt>{zh ? '预计取消时间' : 'Scheduled cancellation'}</dt>
                <dd>{date(data.cancelAt)}</dd>
              </div>
            )}
          </dl>
        )}
        <div className="settings-dialog-actions">
          <Button onClick={reload} loading={loading}>
            {zh ? '刷新状态' : 'Refresh status'}
          </Button>
          {!new URLSearchParams(window.location.search).has('_ptxn') && data?.checkoutAllowed && (sandbox || data.checkoutEnabled) && !error && (
            <Button
              theme="solid"
              onClick={() => void checkout()}
              loading={opening}
              disabled={loading || awaitingConfirmation}
            >
              {sandbox ? 'Open sandbox checkout' : zh ? '订阅 Pro' : 'Subscribe'}
            </Button>
          )}
        </div>
      </section>
      {!sandbox && <ProSupportNote />}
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
