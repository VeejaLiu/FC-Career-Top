'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type LanguageOption = {
  language: string;
  name: string;
  icon: string;
  home: string;
  hasPricing: boolean;
};

export default function LanguageLinks({
  locale,
  label,
  currentHome,
  paths,
  options,
}: {
  locale: string;
  label: string;
  currentHome: string;
  paths: readonly string[];
  options: LanguageOption[];
}) {
  const pathname = usePathname();
  const selected = options.find(({ language }) => language === locale);
  const currentPrefix = currentHome === '/' ? '' : currentHome;
  const currentPath = pathname.replace(/\/$/, '').slice(currentPrefix.length) || '/';
  const page = paths.includes(currentPath) ? currentPath : '/404';

  return (
    <details key={pathname} className="dropdown dropdown-end shrink-0">
      <summary
        aria-label={label}
        className="flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-md border border-white/30 px-2 text-white hover:bg-white/10"
      >
        {selected && (
          <>
            <Image src={selected.icon} alt="" width={20} height={15} className="shrink-0" />
            <span lang={locale} className="hidden whitespace-nowrap xl:inline">
              {selected.name}
            </span>
          </>
        )}
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 shrink-0">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ul
        aria-label={label}
        className="language-menu dropdown-content menu z-[100] mt-2 max-h-[70dvh] w-max min-w-48 max-w-[calc(100vw-1.5rem)] flex-nowrap overflow-y-auto rounded-box bg-[#151616] p-2 text-white shadow-lg"
      >
        {options.filter(({ hasPricing }) => page !== '/pricing' || hasPricing).map(({ language, name, icon, home }) => (
          <li key={language}>
            <Link
              href={page === '/' ? home : `${home === '/' ? '' : home}${page}`}
              hrefLang={language}
              lang={language}
              aria-current={language === locale ? 'page' : undefined}
              className={`whitespace-nowrap text-base${language === locale ? ' font-medium bg-white/10' : ''}`}
            >
              <Image src={icon} alt="" width={20} height={15} loading="eager" className="shrink-0" />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
