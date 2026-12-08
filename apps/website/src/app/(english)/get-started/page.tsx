import { SetupContent } from '@/app/components/SetupContent';
import { corePageMetadata } from '@/lib/i18n';

export const metadata = corePageMetadata('en', '/get-started');

export default function GetStartedPage() {
  return <SetupContent locale="en" />;
}
