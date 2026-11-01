import { forwardRef } from 'react';
import { Button } from '@douyinfe/semi-ui';
import type { ButtonProps } from '@douyinfe/semi-ui/lib/es/button/Button';

interface HeaderIconButtonProps extends ButtonProps {
  'aria-label': string;
  unreadCount?: number;
}

export const HeaderIconButton = forwardRef<
  React.ElementRef<typeof Button>,
  HeaderIconButtonProps
>(function HeaderIconButton(
  { children, className = '', unreadCount = 0, ...props },
  ref,
) {
  const hasUnread = Number.isFinite(unreadCount) && unreadCount > 0;
  return (
    <Button
      {...props}
      ref={ref}
      theme="borderless"
      type="tertiary"
      className={`header-icon-button ${className}`.trim()}
      aria-label={
        hasUnread
          ? `${props['aria-label']} (${unreadCount})`
          : props['aria-label']
      }
    >
      <span className="header-icon-content">{children}</span>
      {hasUnread && (
        <span className="header-icon-badge" aria-hidden="true">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Button>
  );
});
