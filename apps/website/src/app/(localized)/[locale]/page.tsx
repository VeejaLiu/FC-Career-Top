import { notFound } from 'next/navigation';
import { HomeContent } from '@/app/components/HomeContent';
import { corePageMetadata, localeFromSlug } from '@/lib/i18n';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = localeFromSlug((await params).locale);
  if (!locale) notFound();
  return corePageMetadata(locale, '/');
}

export default async function HomePage({ params }: Props) {
  const locale = localeFromSlug((await params).locale);
  if (!locale) notFound();
  return <HomeContent locale={locale} />;
}
