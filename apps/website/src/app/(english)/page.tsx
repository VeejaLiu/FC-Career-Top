import { HomeContent } from '@/app/components/HomeContent';
import { corePageMetadata } from '@/lib/i18n';

export const metadata = corePageMetadata('en', '/');

export default function HomePage() {
  return <HomeContent locale="en" />;
}
