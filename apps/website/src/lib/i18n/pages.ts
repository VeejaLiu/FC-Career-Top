import { PricingContent } from '@/app/components/PricingContent';
import { pricingCopy } from './pricing';
import { ChangeLogsContent, PostsContent } from '@/app/components/EditorialContent';
import { ContactContent, PrivacyContent, TermsContent } from '@/app/components/LegalContent';
import { NotFoundContent, StatisticsContent } from '@/app/components/StatisticsContent';
import { localizedMetadata, type SiteLocale, type SitePath } from './index';
import { editorialMeta } from './editorial';
import { legalPageCopy } from './legal';
import { notFoundMessages, statisticsMessages } from './statistics';

type SecondaryPath = Exclude<SitePath, '/' | '/get-started'>;

const components = {
  '/change-logs': ChangeLogsContent,
  '/posts': PostsContent,
  '/contact-us': ContactContent,
  '/privacy': PrivacyContent,
  '/terms': TermsContent,
  '/user-statistics': StatisticsContent,
  '/404': NotFoundContent,
  '/pricing': PricingContent,
} satisfies Record<SecondaryPath, unknown>;

export const secondaryPages = Object.keys(components).map(
  (path) => path.slice(1),
);

export function secondaryPagePath(slug: string): SecondaryPath | undefined {
  const path = `/${slug}`;
  if (Object.hasOwn(components, path)) return path as SecondaryPath;
}

function pageCopy(locale: SiteLocale, path: SecondaryPath) {
  switch (path) {
    case '/pricing':
      return pricingCopy(locale);
    case '/posts':
    case '/change-logs':
      return editorialMeta(locale, path);
    case '/contact-us': {
      const { contactTitle, contactDescription } = legalPageCopy(locale);
      return { title: contactTitle, description: contactDescription };
    }
    case '/privacy': {
      const { privacyTitle, privacyDescription } = legalPageCopy(locale);
      return { title: privacyTitle, description: privacyDescription };
    }
    case '/terms': {
      const { termsTitle, termsDescription } = legalPageCopy(locale);
      return { title: termsTitle, description: termsDescription };
    }
    case '/user-statistics': {
      const { metadataTitle, metadataDescription } = statisticsMessages[locale];
      return { title: metadataTitle, description: metadataDescription };
    }
    case '/404': {
      const { title, metadataDescription } = notFoundMessages[locale];
      return { title, description: metadataDescription };
    }
  }
}

export function secondaryPageMetadata(locale: SiteLocale, path: SecondaryPath) {
  const { title, description } = pageCopy(locale, path);
  return localizedMetadata(
    locale,
    path,
    title,
    description,
    path !== '/user-statistics' && path !== '/404',
  );
}

export function secondaryPageComponent(path: SecondaryPath) {
  return components[path];
}
