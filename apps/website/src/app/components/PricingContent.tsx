import type { SiteLocale } from '@/lib/i18n';
import { pricingCopy } from '@/lib/i18n/pricing';
import { APP_URL } from '@/lib/seo';

export function PricingContent({ locale }: { locale: SiteLocale }) {
  const copy = pricingCopy(locale);

  return (
    <article className="container mx-auto max-w-3xl px-2 py-8 leading-relaxed sm:px-4">
      <h1 className="mb-4">{copy.title}</h1>
      <p className="mb-6">{copy.description}</p>
      <a className="btn btn-success" href={new URL('/pro', APP_URL).href}>
        {copy.action}
      </a>
    </article>
  );
}
