import Link from 'next/link';
import type { SiteLocale } from '@/lib/i18n';
import { pricingCopy } from '@/lib/i18n/pricing';

export function PricingContent({ locale }: { locale: SiteLocale }) {
  const copy = pricingCopy(locale);
  return (
    <article className="container mx-auto max-w-3xl px-2 py-8 leading-relaxed sm:px-4">
      <h1 className="mb-4">{copy.title}</h1>
      <p>{copy.intro}</p>
      <div className="my-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-current/20 p-5">
          <h2 className="mb-2">{copy.free}</h2>
          <p className="mb-3 font-semibold">{copy.freePrice}</p>
          <p>{copy.freeFeatures}</p>
        </section>
        <section className="rounded-lg border border-current/20 p-5">
          <h2 className="mb-2">{copy.annual}</h2>
          <p className="mb-3 font-semibold">{copy.annualPrice}</p>
          <p>{copy.annualFeatures}</p>
        </section>
      </div>
      <p className="mb-3">{copy.availability}</p>
      <p className="mb-3">
        {copy.history}
      </p>
      <Link className="underline" href="/refund">{copy.refund}</Link>
    </article>
  );
}
