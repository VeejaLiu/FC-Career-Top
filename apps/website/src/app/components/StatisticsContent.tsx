import Link from 'next/link';
import Breadcrumbs from './Breadcrumbs';
import UserStatistics from '../(english)/user-statistics/UserStatistics';
import { localizedPath, translator, type SiteLocale } from '@/lib/i18n';
import { notFoundMessages, statisticsMessages } from '@/lib/i18n/statistics';

export function StatisticsContent({ locale }: { locale: SiteLocale }) {
  const copy = statisticsMessages[locale];
  const t = translator(locale);
  return (
    <div className="container max-w-5xl mx-auto px-2 sm:px-4 py-8">
      <Breadcrumbs
        title={copy.breadcrumb}
        path={localizedPath(locale, '/user-statistics')}
        homePath={localizedPath(locale, '/')}
        homeLabel={t('home')}
        label={t('breadcrumb')}
      />
      <h1 className="text-3xl sm:text-4xl font-bold">{copy.title}</h1>
      <p className="mt-4 mb-6">{copy.description}</p>
      <UserStatistics locale={locale} copy={copy} />
    </div>
  );
}

export function NotFoundContent({ locale }: { locale: SiteLocale }) {
  const copy = notFoundMessages[locale];
  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">
        {locale === 'en' ? 'Page not found' : copy.title}
      </h1>
      <p className="mt-4">{copy.description}</p>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link href={localizedPath(locale, '/')} className="underline">
          {copy.home}
        </Link>
        <Link href={localizedPath(locale, '/get-started')} className="underline">
          {copy.guide}
        </Link>
      </div>
    </div>
  );
}
