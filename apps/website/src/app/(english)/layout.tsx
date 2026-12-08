import type { Metadata } from 'next';
import SiteLayout, { SITE_LOGO } from '@/app/components/SiteLayout';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  icons: { icon: { url: SITE_LOGO, type: 'image/svg+xml', sizes: 'any' } },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout locale="en">{children}</SiteLayout>;
}
