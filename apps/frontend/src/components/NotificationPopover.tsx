import { LoadErrorComponent } from './Other';
import {
  Banner,
  Button,
  LocaleConsumer,
  Switch,
  Spin,
  Tooltip,
} from '@douyinfe/semi-ui';
import { IconCheckChoiceStroked } from '@douyinfe/semi-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import {
  NotificationApis,
  NotificationBody,
  NotificationCursor,
  NotificationScope,
} from '../service/NotificationApis.ts';
import { getColorByPosition } from '../common/player-helper.ts';
import './NotificationPopover.css';
import { PlayerAvatar } from './PlayerAvatar';

function NotificationChange({
  label,
  before,
  after,
}: {
  label: string;
  before?: number | null;
  after?: number | null;
}) {
  const delta = before == null || after == null ? 0 : after - before;
  return (
    <div className="notification-change">
      <dt>{label}</dt>
      <dd>
        <span>{before ?? '—'}</span>
        <span className="notification-change-arrow" aria-hidden="true">
          →
        </span>
        <strong data-direction={delta > 0 ? 'up' : delta < 0 ? 'down' : 'same'}>
          {after ?? '—'}
        </strong>
      </dd>
    </div>
  );
}

function getNotificationContent(notification: NotificationBody, locale: any) {
  if (notification.message_type !== 'PlayerUpdate')
    return <p className="notification-unknown">{locale.UnknownMessageType}</p>;
  switch (notification.message_subtype) {
    case 'PlayerUpdate.SkillMove':
      return (
        <dl className="notification-changes">
          <NotificationChange
            label={locale.SkillMove}
            before={notification.old_skillmoves}
            after={notification.skillmoves}
          />
        </dl>
      );
    case 'PlayerUpdate.WeakFoot':
      return (
        <dl className="notification-changes">
          <NotificationChange
            label={locale.WeakFoot}
            before={notification.old_weakfoot}
            after={notification.weakfoot}
          />
        </dl>
      );
    case 'PlayerUpdate.Overall':
      return (
        <dl className="notification-changes">
          <NotificationChange
            label={locale.Overall}
            before={notification.old_overall_rating}
            after={notification.overall_rating}
          />
          <NotificationChange
            label={locale.Potential}
            before={notification.old_potential}
            after={notification.potential}
          />
        </dl>
      );
    default:
      return (
        <p className="notification-unknown">
          {locale.UnknownMessageType}: {notification.message_subtype}
        </p>
      );
  }
}

export const NotificationItem = ({
  notification,
}: {
  notification: NotificationBody;
}) => (
  <LocaleConsumer componentName="NotificationItem">
    {(locale: any) => (
      <div className="notification-item-layout">
        <div className="notification-avatar">
          <PlayerAvatar playerID={notification.player_id} name="" size={36} />
        </div>
        <div className="notification-item-body">
          <div className="notification-item-heading">
            <div className="notification-player-name">
              <span
                className="notification-position"
                style={{
                  color: getColorByPosition(notification.player_position || ''),
                }}
              >
                {notification.player_position}
              </span>
              <strong>{notification.player_name}</strong>
            </div>
            {!notification.is_read && (
              <span className="notification-unread-dot" aria-hidden="true" />
            )}
          </div>
          <p className="notification-date">
            <span>{locale.GameDate}</span>
            <time dateTime={notification.in_game_date}>
              {notification.in_game_date}
            </time>
          </p>
          {getNotificationContent(notification, locale)}
          {!notification.is_read && (
            <span className="sr-only">{locale.MarkAsRead}</span>
          )}
        </div>
      </div>
    )}
  </LocaleConsumer>
);

interface NotificationPopoverProps extends NotificationScope {
  updateUnreadCount: () => void;
}

const PAGE_SIZE = 20;

const FILTERS = [
  ['all', 'All'],
  ['PlayerUpdate.Overall', 'Overall'],
  ['PlayerUpdate.SkillMove', 'SkillMove'],
  ['PlayerUpdate.WeakFoot', 'WeakFoot'],
] as const;

function NotificationFeedFooter({
  context,
}: {
  context: { loading: boolean; error: boolean; retry: () => void };
}) {
  if (context.loading) {
    return (
      <div className="notification-feed-status" role="status">
        <Spin size="small" />
      </div>
    );
  }
  return context.error ? (
    <div className="notification-feed-status">
      <LoadErrorComponent onRetry={context.retry} />
    </div>
  ) : null;
}

export const NotificationPopover = ({
  gameVersion,
  careerId,
  updateUnreadCount,
}: NotificationPopoverProps) => {
  const [items, setItems] = useState<NotificationBody[]>([]);
  const [onlyShowUnread, setOnlyShowUnread] = useState(false);
  const [filterValue, setFilterValue] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const pendingAction = useRef(false);
  const cursor = useRef<NotificationCursor | null>();
  const failed = useRef(false);
  const mounted = useRef(false);

  const loadNext = useCallback(
    async (retry = false) => {
      if (
        request.current ||
        pendingAction.current ||
        cursor.current === null ||
        (failed.current && !retry)
      )
        return;
      const controller = new AbortController();
      request.current = controller;
      setLoading(true);
      setLoadError(false);
      try {
        const batch = await NotificationApis.getNotificationBatch({
          scope: { gameVersion, careerId },
          cursor: cursor.current,
          limit: PAGE_SIZE,
          filter: filterValue,
          onlyUnread: onlyShowUnread,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!Array.isArray(batch.items) || !('nextCursor' in batch)) {
          throw new Error('Invalid notification batch');
        }
        cursor.current = batch.nextCursor;
        failed.current = false;
        setItems((previous) => [...previous, ...batch.items]);
      } catch {
        if (controller.signal.aborted) return;
        failed.current = true;
        setLoadError(true);
      } finally {
        if (request.current === controller) {
          request.current = null;
          setLoading(false);
        }
      }
    },
    [careerId, filterValue, gameVersion, onlyShowUnread],
  );

  useEffect(() => {
    mounted.current = true;
    cursor.current = undefined;
    failed.current = false;
    setItems([]);
    void loadNext();
    return () => {
      mounted.current = false;
      request.current?.abort();
      request.current = null;
    };
  }, [loadNext]);

  async function markRead(id?: number) {
    if (pendingAction.current || request.current) return;
    pendingAction.current = true;
    setActionBusy(true);
    setActionError(false);
    try {
      const scope = { gameVersion, careerId };
      if (id == null) await NotificationApis.markAllAsRead(scope);
      else await NotificationApis.markAsRead(id, scope);
      updateUnreadCount();
      if (!mounted.current) return;
      if (id == null && onlyShowUnread) {
        cursor.current = null;
        failed.current = false;
        setLoadError(false);
      }
      setItems((previous) =>
        onlyShowUnread
          ? previous.filter((item) => id != null && item.id !== id)
          : previous.map((item) =>
              id == null || item.id === id ? { ...item, is_read: 1 } : item,
            ),
      );
    } catch {
      if (mounted.current) setActionError(true);
    } finally {
      pendingAction.current = false;
      if (mounted.current) {
        setActionBusy(false);
        if (onlyShowUnread && items.length === 1 && id != null) void loadNext();
      }
    }
  }

  return (
    <LocaleConsumer componentName={'NotificationPopover'}>
      {(localeData: any, localeCode: string, dateFnsLocale: any) => (
        <div className="notification-panel">
          {/* Header ---- Start */}
          <div className="notification-panel-header">
            <span className="notification-panel-title">{localeData.Title}</span>
            <div className="notification-panel-actions">
              <span>{localeData.OnlyShowUnread}</span>
              <Switch
                aria-label={localeData.OnlyShowUnread}
                disabled={actionBusy}
                checked={onlyShowUnread}
                onChange={setOnlyShowUnread}
              />
              <Tooltip content={localeData.MarkAllAsRead} position={'top'}>
                <Button
                  theme="borderless"
                  aria-label={localeData.MarkAllAsRead}
                  icon={<IconCheckChoiceStroked size="large" />}
                  disabled={loading || actionBusy || loadError || !items.length}
                  loading={actionBusy}
                  onClick={() => void markRead()}
                />
              </Tooltip>
            </div>
          </div>
          {/* Header ---- End */}

          {/* Content ---- Start */}
          <div
            className="notification-panel-filters"
            role="group"
            aria-label={localeData.FilterLabel}
          >
            {FILTERS.map(([value, label]) => (
              <Button
                key={value}
                htmlType="button"
                className="notification-filter"
                aria-pressed={filterValue === value}
                disabled={actionBusy}
                onClick={() => setFilterValue(value)}
              >
                {localeData.FilterOption[label]}
              </Button>
            ))}
          </div>
          {actionError && (
            <LocaleConsumer componentName="SettingsPage">
              {(copy: any) => (
                <Banner
                  type="danger"
                  description={copy.SaveFailed}
                  closeIcon
                  onClose={() => setActionError(false)}
                />
              )}
            </LocaleConsumer>
          )}
          <div className="notification-panel-content" aria-busy={loading}>
            {!items.length ? (
              loadError ? (
                <LoadErrorComponent onRetry={() => void loadNext(true)} />
              ) : (
                <div className="notification-list-state" role="status">
                  {loading ? (
                    <Spin size="small" />
                  ) : onlyShowUnread ? (
                    localeData.EmptyUnread
                  ) : (
                    localeData.Empty
                  )}
                </div>
              )
            ) : (
              <Virtuoso
                key={`${filterValue}:${onlyShowUnread}`}
                data={items}
                className="notification-feed"
                computeItemKey={(index, notification) =>
                  notification.id ?? index
                }
                increaseViewportBy={{ top: 120, bottom: 240 }}
                endReached={() => void loadNext()}
                atBottomStateChange={(atBottom) => {
                  if (atBottom) void loadNext();
                }}
                context={{
                  loading,
                  error: loadError,
                  retry: () => void loadNext(true),
                }}
                components={{ Footer: NotificationFeedFooter }}
                itemContent={(_, notification) => (
                  <Button
                    htmlType="button"
                    disabled={
                      loading ||
                      actionBusy ||
                      !!notification.is_read ||
                      notification.id == null
                    }
                    className={`notification-item ${notification.is_read ? 'read' : 'unread'}`}
                    onClick={() => void markRead(notification.id)}
                  >
                    <NotificationItem notification={notification} />
                  </Button>
                )}
              />
            )}
          </div>
        </div>
      )}
    </LocaleConsumer>
  );
};
