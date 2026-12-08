import Link from 'next/link';
import { absoluteUrl } from '@/lib/seo';
import JsonLd from './JsonLd';

export default function Breadcrumbs({
  title,
  path,
  homeLabel = 'Home',
  homePath = '/',
  label = 'Breadcrumb',
}: {
  title: string;
  path: string;
  homeLabel?: string;
  homePath?: string;
  label?: string;
}) {
  return (
    <>
      <nav aria-label={label} className="breadcrumb mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href={homePath} className="underline">
              {homeLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: homeLabel,
              item: absoluteUrl(homePath),
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: title,
              item: absoluteUrl(path),
            },
          ],
        }}
      />
    </>
  );
}
