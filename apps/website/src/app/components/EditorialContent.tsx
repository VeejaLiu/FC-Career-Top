import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from './Breadcrumbs';
import { localizedPath, translator, type SiteLocale } from '@/lib/i18n';
import { editorialCopy } from '@/lib/i18n/editorial';

function EditorialBreadcrumbs({
  locale,
  title,
  route,
}: {
  locale: SiteLocale;
  title: string;
  route: '/change-logs' | '/posts';
}) {
  const t = translator(locale);
  return (
    <Breadcrumbs
      title={title}
      path={localizedPath(locale, route)}
      homeLabel={t('home')}
      homePath={localizedPath(locale, '/')}
      label={t('breadcrumb')}
    />
  );
}

function ReleaseDate({
  date,
  locale,
  isoEnglish = false,
}: {
  date: string;
  locale: SiteLocale;
  isoEnglish?: boolean;
}) {
  const label =
    locale === 'en' && isoEnglish
      ? date
      : new Intl.DateTimeFormat(locale, {
          dateStyle: 'long',
          timeZone: 'UTC',
        }).format(new Date(date));
  return <time dateTime={date}>{label}</time>;
}

function ChangeScreenshot({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className="mt-4 rounded-lg w-full h-auto"
    />
  );
}

export function ChangeLogsContent({ locale }: { locale: SiteLocale }) {
  const copy = editorialCopy(locale);
  const t = translator(locale);
  const releases = [
    {
      date: '2026-10-19',
      title: copy.recentTitle,
      items: [copy.recentSync, copy.recentCharts, copy.recentGuide],
    },
    {
      date: '2026-10-17',
      title: copy.careerTitle,
      items: [
        copy.careerManagement,
        copy.careerUpload,
        copy.careerCompare,
        copy.careerHistory,
        copy.careerShare,
      ],
    },
    {
      date: '2026-10-10',
      title: copy.loginTitle,
      items: [
        copy.loginGoogle,
        copy.loginSettings,
        copy.loginKey,
        copy.loginPage,
        copy.loginGuide,
      ],
    },
  ];
  return (
    <div className="container max-w-4xl mx-auto px-2 sm:px-4 py-8 leading-relaxed">
      <EditorialBreadcrumbs
        locale={locale}
        title={copy.changesCrumb}
        route="/change-logs"
      />
      <h1 className="text-3xl sm:text-4xl font-bold">{copy.changesHeading}</h1>
      <p className="mt-4 mb-8">
        {copy.changesIntro}{' '}
        <Link
          href={localizedPath(locale, '/get-started')}
          className="underline"
        >
          {t('setup_guide')}
        </Link>
      </p>
      {releases.map(({ date, title, items }) => (
        <article
          key={date}
          id={`change-${date.replaceAll('-', '')}`}
          className="mb-10 rounded-lg border border-gray-300 p-5"
        >
          <ReleaseDate date={date} locale={locale} />
          <h2 className="text-2xl font-semibold mt-2">{title}</h2>
          <ul className="mt-4 list-disc pl-6 space-y-2">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      ))}
      <article id="change-20261009" className="mb-10 scroll-mt-20">
        <h2 className="text-2xl font-bold">{copy.hostingTitle}</h2>
        <p className="mt-3">
          <ReleaseDate date="2026-10-09" locale={locale} isoEnglish />
        </p>
        <ul className="list-disc pl-6 mt-4 space-y-2">
          {[copy.hostingCloudflare, copy.hostingEmail, copy.hostingDocs].map(
            (item) => (
              <li key={item}>{item}</li>
            )
          )}
        </ul>
      </article>
      <article id="change-20241211" className="mb-10">
        <h2 className="text-2xl font-bold">{copy.notificationsTitle}</h2>
        <p className="mt-3">
          <ReleaseDate date="2024-12-11" locale={locale} isoEnglish />
        </p>
        <p className="mt-2">{copy.notificationsIntro}</p>
        <h3 className="text-lg font-semibold mt-4">
          {copy.notificationsMetrics}
        </h3>
        <ul className="list-disc list-inside mt-2">
          {[
            copy.notificationsOverall,
            copy.notificationsPotential,
            copy.notificationsWeakFoot,
            copy.notificationsSkills,
          ].map((item) => (
            <li key={item}>
              <strong>{item}</strong>
            </li>
          ))}
        </ul>
        <p className="mt-2">{copy.notificationsDecisions}</p>
        <p className="mt-2">{copy.notificationsSupport}</p>
        <ChangeScreenshot
          src="/changelogs/20241211/notifications.webp"
          alt={copy.notificationsImage}
          width={1280}
          height={718}
        />
      </article>
      <article id="change-20241203" className="mb-10">
        <h2 className="text-2xl font-bold">
          <span aria-hidden="true">🏅</span> {copy.medalsTitle}
        </h2>
        <p className="mt-3">
          <ReleaseDate date="2024-12-03" locale={locale} isoEnglish />
        </p>
        <p className="mt-2">{copy.medalsIntro}</p>
        <p className="mt-2">{copy.medalsGold}</p>
        <p className="mt-2">{copy.medalsTopThree}</p>
        <ChangeScreenshot
          src="/changelogs/20241203/golden_player.webp"
          alt={copy.medalsImage}
          width={987}
          height={428}
        />
      </article>
      <article id="change-20240905" className="mb-10">
        <h2 className="text-2xl font-bold">{copy.firstTitle}</h2>
        <p className="mt-3">
          <ReleaseDate date="2024-09-05" locale={locale} isoEnglish />
        </p>
        <p className="mt-4">{copy.firstIntro}</p>
        <h3 className="text-lg font-semibold mt-4">{copy.firstSquad}</h3>
        <ul className="list-disc pl-6 mt-2 space-y-1">
          <li>{copy.firstNames}</li>
          <li>{copy.firstRatings}</li>
        </ul>
        <h3 className="text-lg font-semibold mt-4">{copy.firstHistory}</h3>
        <ul className="list-disc pl-6 mt-2 space-y-1">
          <li>{copy.firstGrowth}</li>
          <li>{copy.firstSnapshots}</li>
        </ul>
        <ChangeScreenshot
          src="/changelogs/20240905/player_list.webp"
          alt={copy.firstSquadImage}
          width={1125}
          height={1045}
        />
        <ChangeScreenshot
          src="/changelogs/20240905/player_trends.webp"
          alt={copy.firstTrendsImage}
          width={1125}
          height={1045}
        />
      </article>
    </div>
  );
}

export function PostsContent({ locale }: { locale: SiteLocale }) {
  const copy = editorialCopy(locale);
  const guide = localizedPath(locale, '/get-started');
  return (
    <div className="container max-w-4xl mx-auto px-2 sm:px-4 py-8">
      <EditorialBreadcrumbs
        locale={locale}
        title={copy.postsCrumb}
        route="/posts"
      />
      <h1 className="text-3xl sm:text-4xl font-bold">{copy.postsHeading}</h1>
      <p className="mt-4 mb-8 text-lg leading-relaxed">{copy.postsIntro}</p>
      <div className="space-y-6">
        <article className="rounded-lg border border-gray-400 p-5">
          <h2 className="text-2xl font-semibold">
            <Link href={guide} className="underline">
              {copy.guideTitle}
            </Link>
          </h2>
          <p className="mt-3 leading-relaxed">{copy.guideDescription}</p>
          <Link href={guide} className="inline-block mt-4 underline">
            {copy.guideLink}
          </Link>
        </article>
        <article className="flex flex-col sm:flex-row gap-5 rounded-lg border border-gray-400 p-5">
          <Image
            src="/logo.png"
            width={150}
            height={150}
            alt={copy.postsLogo}
            className="w-24 h-24 sm:w-36 sm:h-36 object-contain shrink-0"
          />
          <div>
            <h2 className="text-2xl font-semibold">
              <a
                href="https://medium.com/@veejaliu/fc24-how-to-import-legendary-players-into-your-career-mode-67ebfa299fcc"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {copy.legendaryTitle}
              </a>
            </h2>
            <p className="mt-3 leading-relaxed">{copy.legendaryDescription}</p>
            <p className="mt-3 text-sm">{copy.legendaryByline}</p>
          </div>
        </article>
      </div>
    </div>
  );
}
