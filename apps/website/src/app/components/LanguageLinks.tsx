'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type LanguageOption = {
  language: string;
  name: string;
  icon: string;
  home: string;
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
  const currentPrefix = currentHome === '/' ? '' : currentHome;
  const currentPath = pathname.replace(/\/$/, '').slice(currentPrefix.length) || '/';
  const page = paths.includes(currentPath) ? currentPath : '/404';

  return (
    <details key={pathname} className="dropdown dropdown-end shrink-0">
      <summary
        aria-label={label}
        className="flex h-8 cursor-pointer list-none items-center rounded-md border border-white/30 px-2 text-sm text-white hover:bg-white/10"
      >
        <span aria-hidden="true">🌐</span>
        <span lang={locale} className="ml-1 hidden xl:inline">
          {options.find(({ language }) => language === locale)?.name}
        </span>
      </summary>
      <ul
        aria-label={label}
        className="language-menu dropdown-content menu z-[100] mt-2 max-h-[70dvh] w-max min-w-48 max-w-[calc(100vw-1.5rem)] flex-nowrap overflow-y-auto rounded-box bg-[#151616] p-2 text-white shadow-lg"
      >
        {options.map(({ language, name, icon, home }) => (
          <li key={language}>
            <Link
              href={page === '/' ? home : `${home === '/' ? '' : home}${page}`}
              hrefLang={language}
              lang={language}
              aria-current={language === locale ? 'page' : undefined}
              className={`whitespace-nowrap${language === locale ? ' font-semibold bg-white/10' : ''}`}
            >
              <Image src={icon} alt="" width={20} height={15} className="shrink-0" />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
