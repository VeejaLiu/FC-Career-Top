import { secondaryPageComponent, secondaryPageMetadata } from '@/lib/i18n/pages';

const path = '/terms';
export const metadata = secondaryPageMetadata('en', path);

export default function Page() {
  const Content = secondaryPageComponent(path);
  return <Content locale="en" />;
}
