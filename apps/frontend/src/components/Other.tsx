import { Button, LocaleConsumer, Skeleton, Spin } from '@douyinfe/semi-ui';
import { IconEmpty } from '@douyinfe/semi-icons-lab';

/**
 * No data component
 *
 * @constructor
 */
export function NoDataComponent() {
  return (
    <LocaleConsumer componentName="NoDataComponent">
      {(locale: { message: string; getStartedPage: string }) => {
        const [before, after] = locale.message.split('{guide}');
        return (
          <div className="page-state text-gray-500">
            <div className="items-center justify-center flex flex-col">
              <IconEmpty className="mb-2" size="extra-large" />
              <div className="mt-2">
                {before}
                <a
                  className="text-blue-500 hover:text-blue-700 hover:underline"
                  href="/get-started"
                >
                  {locale.getStartedPage}
                </a>
                {after}
              </div>
            </div>
          </div>
        );
      }}
    </LocaleConsumer>
  );
}

export function LoadingComponent() {
  return (
    <LocaleConsumer componentName="AsyncState">
      {(locale: { loading: string }) => (
        <div className="page-state" role="status" aria-label={locale.loading}>
          <Spin size="large" />
        </div>
      )}
    </LocaleConsumer>
  );
}

export function PlayerLoadingComponent() {
  return (
    <LocaleConsumer componentName="AsyncState">
      {(locale: { loading: string }) => (
        <div className="page-container" role="status" aria-label={locale.loading}>
          <div aria-hidden="true" className="flex flex-col gap-4 py-4">
            <Skeleton.Title style={{ width: 'min(180px, 50%)' }} />
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton.Paragraph key={index} rows={1} />
            ))}
          </div>
        </div>
      )}
    </LocaleConsumer>
  );
}

export function LoadErrorComponent({ onRetry }: { onRetry: () => void }) {
  return (
    <LocaleConsumer componentName="AsyncState">
      {(locale: any) => (
        <div className="page-state" role="alert">
          <div>
            <p className="mb-4">{locale.error}</p>
            <Button onClick={onRetry}>{locale.retry}</Button>
          </div>
        </div>
      )}
    </LocaleConsumer>
  );
}
