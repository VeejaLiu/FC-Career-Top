import { PricingContent } from '@/app/components/PricingContent';
import { secondaryPageMetadata } from '@/lib/i18n/pages';

export const metadata = secondaryPageMetadata('en', '/pricing');

export default function PricingPage() {
  return <PricingContent locale="en" />;
}
