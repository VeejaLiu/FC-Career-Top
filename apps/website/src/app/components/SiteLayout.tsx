import { hasPricingLocale, pricingCopy } from '@/lib/i18n/pricing';
import '@/app/globals.css';
import NavLink from '@/app/components/NavLink';
import Link from 'next/link';
import Footer from './Footer';
import LanguageLinks from './LanguageLinks';
import Image from 'next/image';
import { GoogleAnalytics } from '@next/third-parties/google';
import { MenuIcon } from '@/constant/icons';
import { APP_URL } from '@/lib/seo';
import { type SiteLocale, localeIcon, localeName, localizedPath, siteLocales, sitePaths, translator } from '@/lib/i18n';

export const SITE_LOGO = '/logo.svg';

export default function SiteLayout({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: SiteLocale;
}) {
  const t = translator(locale);
  const home = localizedPath(locale, '/');
  const navigation = [
    { href: home, label: t('home') },
    { href: localizedPath(locale, '/get-started'), label: t('get_started') },
    { href: localizedPath(locale, '/pricing'), label: locale === 'zh-TW' ? '價格' : pricingCopy(locale).title },
    { href: localizedPath(locale, '/change-logs'), label: t('changes') },
    { href: localizedPath(locale, '/posts'), label: t('articles') },
    { href: localizedPath(locale, '/contact-us'), label: t('contact') },
  ];
  return (
    <html lang={locale}>
      <body>
        <a href="#main-content" className="skip-link">
          {t('skip_to_content')}
        </a>
        <div className="flex flex-col min-h-screen">
          <nav
            aria-label={t('main_navigation')}
            className="h-16 bg-[#151616] flex items-center fixed top-0 w-full z-10"
          >
            <div className="flex h-full items-center gap-2 w-full">
              <div className="shrink-0">
                <Link href={home}>
                  <div className="brand text-white mr-1 font-medium cursor-pointer flex items-center">
                    <Image
                      src={SITE_LOGO}
                      alt="FC Career Top"
                      width={32}
                      height={32}
                      className="h-8 mr-2 bg-white rounded-full"
                    />
                    <span className="italic">FC</span>
                    <span className="italic">Career</span>
                    <span className="italic">.top</span>
                  </div>
                </Link>
              </div>

              {/* Dropdown */}
              <details className="mobile-navigation dropdown flex-grow xl:hidden">
                <summary
                  className="btn bg-transparent border-0 p-0 m-0 text-inherit cursor-pointer focus:outline-none hover:bg-transparent"
                  aria-label={t('open_navigation_menu')}
                >
                  <MenuIcon className="w-6 h-6" />
                </summary>
                <ul className="dropdown-content bg-[#151616] menu rounded-box z-[100] w-52 p-2 shadow">
                  {navigation.map(({ href, label }) => (
                    <li key={href}>
                      <NavLink href={href}>{label}</NavLink>
                    </li>
                  ))}
                </ul>
              </details>

              <ul className="hidden items-center flex-grow xl:flex">
                {navigation.map(({ href, label }) => (
                  <li key={href}>
                    <NavLink href={href}>{label}</NavLink>
                  </li>
                ))}
              </ul>
              <div className="ml-auto">
                <LanguageLinks
                  locale={locale}
                  label={t('language')}
                  currentHome={home}
                  paths={sitePaths}
                  options={siteLocales.map((language) => ({
                    language,
                    hasPricing: hasPricingLocale(language),
                    name: localeName(language),
                    icon: localeIcon(language),
                    home: localizedPath(language, '/'),

                  }))}
                />
              </div>
              <div className="min-w-0 mr-1">
                <a href={APP_URL} target="_blank" rel="noopener noreferrer">
                  <div className="go-to-app-button flex items-center">
                    {t('go_to_app')}
                  </div>
                </a>
              </div>
            </div>
          </nav>
          <main id="main-content" className="flex-grow p-4 mt-16">
            {children}
          </main>
          <footer className="bg-gray-800 text-white p-4 text-center">
            <Footer locale={locale} />
          </footer>
        </div>
        <GoogleAnalytics gaId="G-2SNN4F98MN" />
      </body>
    </html>
  );
}
