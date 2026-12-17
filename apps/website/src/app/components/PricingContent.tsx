import { deploymentGuide, feedbackEmail, proSupport } from '../../../../shared/pro-support';
import type { SiteLocale } from '@/lib/i18n';
import { pricingCopy } from '@/lib/i18n/pricing';
import { APP_URL } from '@/lib/seo';

export function PricingContent({ locale }: { locale: SiteLocale }) {
  const note = proSupport(locale);
  const copy = pricingCopy(locale);

  return (
    <article className="container mx-auto max-w-3xl px-2 py-8 leading-relaxed sm:px-4">
      <h1 className="mb-4">{copy.title}</h1>
      <p className="mb-6">{copy.description}</p>
      <a className="btn btn-success" href={new URL('/billing/checkout', APP_URL).href}>
        {copy.action}
      </a>
      <section className="mt-8 space-y-4 border-t border-current/20 pt-6">
        <h2 className="text-xl font-semibold">{note.title}</h2>
        <p>{note.story}</p>
        <p>{note.support}</p>
        <p>{note.feedback}</p>
        <div className="flex flex-wrap gap-5">
          <a className="underline" href={deploymentGuide}>{note.guide}</a>
          <a className="underline" href={feedbackEmail}>{note.contact}</a>
        </div>
      </section>
    </article>
  );
}
