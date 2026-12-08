import { notFound } from 'next/navigation';
import { SetupContent } from '@/app/components/SetupContent';
import { corePageMetadata, localeFromSlug } from '@/lib/i18n';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = localeFromSlug((await params).locale);
  if (!locale) notFound();
  return corePageMetadata(locale, '/get-started');
}

export default async function GetStartedPage({ params }: Props) {
  const locale = localeFromSlug((await params).locale);
  if (!locale) notFound();
  return <SetupContent locale={locale} />;
}
