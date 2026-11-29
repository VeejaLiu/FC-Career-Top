import type { MetadataRoute } from 'next';
import { indexablePaths, localizedPath, siteLocales, supportsLocale } from '@/lib/i18n';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...siteLocales.flatMap((locale) =>
      indexablePaths.filter((path) => supportsLocale(locale, path)).map((path) => ({ url: absoluteUrl(localizedPath(locale, path)) })),
    ),
    { url: absoluteUrl('/refund') },
  ];
}
