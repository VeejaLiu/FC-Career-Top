import type { ReactNode } from 'react';
import Link from 'next/link';
import { localizedPath, translator, type SiteLocale } from '@/lib/i18n';
import { legalPageCopy } from '@/lib/i18n/legal';
import Breadcrumbs from './Breadcrumbs';

const supportAddress = 'support@fccareer.top';
const companyWebsite = 'https://hezeyingtao.com/';
const projectRepository = 'VeejaLiu/FC-Career-Top';
const discordUrl = 'https://discord.gg/aKfWAtbJ8F';

function interpolate(text: string, marker: string, element: ReactNode) {
  const [before, after] = text.split(marker);
  return (
    <>
      {before}
      {element}
      {after}
    </>
  );
}

const supportLink = (
  <a className="underline" href={`mailto:${supportAddress}`}>
    {supportAddress}
  </a>
);

function LegalArticle({
  title,
  locale,
  children,
}: {
  title: string;
  locale: SiteLocale;
  children: ReactNode;
}) {
  const copy = legalPageCopy(locale);
  const companyName =
    locale === 'zh-CN' || locale === 'zh-TW'
      ? '菏泽樱桃软件科技有限公司'
      : 'Heze Cherry Software Technology Co., Ltd.';
  const effectiveDate = '2026-11-28';
  const dateLabel = new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(effectiveDate));
  return (
    <article className="container max-w-3xl mx-auto px-2 sm:px-4 py-8 leading-relaxed">
      <h1 className="text-3xl font-bold mb-4">{title}</h1>
      <p className="mb-3">
        {interpolate(
          copy.legalOperator,
          '{company}',
          <a className="underline" href={companyWebsite}>
            {companyName}
          </a>,
        )}
      </p>
      {children}
      <p className="mt-6">
        {interpolate(
          copy.legalEffective,
          '{date}',
          <time dateTime={effectiveDate}>{dateLabel}</time>,
        )}
      </p>
    </article>
  );
}

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-xl font-bold mt-6 mb-2">{title}</h2>
      {children}
    </section>
  );
}

export function PrivacyContent({ locale }: { locale: SiteLocale }) {
  const copy = legalPageCopy(locale);
  return (
    <LegalArticle title={copy.privacyTitle} locale={locale}>
      <p className="mb-6">
        {interpolate(copy.privacyIntroduction, '{support}', supportLink)}
      </p>
      <LegalSection title={copy.privacyCollectedHeading}>
        <p>{copy.privacyAccountData}</p>
        <p className="mt-3">{copy.privacyCareerData}</p>
        <p className="mt-3">{copy.privacyDiagnostics}</p>
      </LegalSection>
      <LegalSection title={copy.privacyUsageHeading}>
        <p>{copy.privacyUsage}</p>
      </LegalSection>
      <LegalSection title={copy.privacyBrowserHeading}>
        <p>{copy.privacyBrowser}</p>
      </LegalSection>
      <LegalSection title={copy.privacyProvidersHeading}>
        <p>{copy.privacyProviders}</p>
      </LegalSection>
      <LegalSection title={copy.privacyRetentionHeading}>
        <p>{interpolate(copy.privacyRetention, '{support}', supportLink)}</p>
      </LegalSection>
      <LegalSection title={copy.privacySecurityHeading}>
        <p>{copy.privacySecurity}</p>
      </LegalSection>
    </LegalArticle>
  );
}

export function TermsContent({ locale }: { locale: SiteLocale }) {
  const copy = legalPageCopy(locale);
  return (
    <LegalArticle title={copy.termsTitle} locale={locale}>
      <p>{copy.termsIntroduction}</p>
      <LegalSection title={copy.termsAccountHeading}>
        <p>
          {interpolate(
            copy.termsAccount,
            '{privacy}',
            <Link
              className="underline"
              href={localizedPath(locale, '/privacy')}
            >
              {copy.privacyTitle}
            </Link>
          )}
        </p>
      </LegalSection>
      <LegalSection title={copy.termsUseHeading}>
        <p>{copy.termsUse}</p>
      </LegalSection>
      <LegalSection title={copy.termsAvailabilityHeading}>
        <p>{copy.termsAvailability}</p>
      </LegalSection>
      <LegalSection title={copy.termsContactHeading}>
        <p>{interpolate(copy.termsContact, '{support}', supportLink)}</p>
      </LegalSection>
    </LegalArticle>
  );
}

export function ContactContent({ locale }: { locale: SiteLocale }) {
  const copy = legalPageCopy(locale);
  const t = translator(locale);
  const contactChannels = [
    {
      name: 'Github',
      title: copy.contactGitHubHint,
      href: `https://github.com/${projectRepository}`,
      text: projectRepository,
    },
    {
      name: 'Discord',
      title: copy.contactDiscordHint,
      href: discordUrl,
      text: discordUrl,
    },
    {
      name: copy.contactEmail,
      title: copy.contactEmailHint,
      href: `mailto:${supportAddress}`,
      text: copy.contactEmailText.replace('{support}', supportAddress),
    },
  ];
  return (
    <div className="container max-w-5xl mx-auto px-2 sm:px-4 py-8">
      <Breadcrumbs
        path={localizedPath(locale, '/contact-us')}
        title={copy.contactBreadcrumb}
        homePath={localizedPath(locale, '/')}
        homeLabel={t('home')}
        label={t('breadcrumb')}
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-6">
        {copy.contactHeading}
      </h1>
      <p className="mb-6 leading-relaxed">
        {interpolate(
          copy.contactIntroduction,
          '{guide}',
          <Link
            href={`${localizedPath(locale, '/get-started')}#troubleshooting`}
            className="underline"
          >
            {copy.contactGuide}
          </Link>
        )}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contactChannels.map(({ name, title, href, text }) => (
          <div
            key={href}
            className="card bg-white dark:bg-gray-800 shadow-lg rounded-lg p-4"
          >
            <h2 className="text-xl font-semibold dark:text-white">{name}</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              <a
                href={href}
                title={title}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 dark:text-blue-400"
              >
                {text}
              </a>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
