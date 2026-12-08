import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteLayout, { SITE_LOGO } from '@/app/components/SiteLayout';
import { localeFromSlug, localeSlug, siteLocales } from '@/lib/i18n';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: { url: SITE_LOGO, type: 'image/svg+xml', sizes: 'any' } },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return siteLocales
    .filter((locale) => locale !== 'en')
    .map((locale) => ({
      locale: localeSlug(locale),
    }));
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = localeFromSlug((await params).locale);
  if (!locale) notFound();
  return <SiteLayout locale={locale}>{children}</SiteLayout>;
}
