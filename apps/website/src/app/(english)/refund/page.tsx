import { LegalArticle } from '@/app/components/LegalContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  'Refund policy',
  'Learn how to request a refund for an FC Career Top subscription purchased through Paddle and how cancellation affects your access.',
  '/refund',
);

export default function RefundPage() {
  return (
    <LegalArticle title="Refund policy" locale="en">
      <p className="mb-3">
        FC Career Top subscriptions purchased through Paddle are subject to{' '}
        <a className="underline" href="https://www.paddle.com/legal/refund-policy">Paddle’s Refund Policy</a>.
        To request a refund, visit{' '}
        <a className="underline" href="https://paddle.net/">Paddle Support</a>{' '}
        and select “Request refund.” Your statutory consumer rights apply.
      </p>
      <p>
        You can cancel automatic renewal through the subscription management link in your Paddle receipt.
        If you cancel, access continues until the end of the period you have paid for.
        If Paddle approves a refund, paid subscription access ends when the refund is approved.
        Your saved career history remains available.
      </p>
    </LegalArticle>
  );
}
