import { notFound } from 'next/navigation';
import { localeFromSlug, supportsLocale } from '@/lib/i18n';
import {
  secondaryPageComponent,
  secondaryPageMetadata,
  secondaryPagePath,
  secondaryPages,
} from '@/lib/i18n/pages';

type Props = { params: Promise<{ locale: string; page: string }> };

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = localeFromSlug(params.locale);
  return secondaryPages.filter((page) => {
    const path = secondaryPagePath(page);
    return locale && path && supportsLocale(locale, path);
  }).map((page) => ({ page }));
}

async function route(params: Props['params']) {
  const { locale: slug, page } = await params;
  const locale = localeFromSlug(slug);
  const path = secondaryPagePath(page);
  if (!locale || !path || !supportsLocale(locale, path)) notFound();
  return { locale, path };
}

export async function generateMetadata({ params }: Props) {
  const { locale, path } = await route(params);
  return secondaryPageMetadata(locale, path);
}

export default async function Page({ params }: Props) {
  const { locale, path } = await route(params);
  const Content = secondaryPageComponent(path);
  return <Content locale={locale} />;
}
