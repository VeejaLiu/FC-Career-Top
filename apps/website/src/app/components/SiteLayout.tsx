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
          <header className="site-header">
            <nav aria-label={t('main_navigation')} className="site-header-inner">
              <Link href={home} className="site-brand">
                <span className="site-brand-mark">
                  <Image
                    src={SITE_LOGO}
                    alt="FC Career Top logo"
                    width={26}
                    height={26}
                    className="w-6 h-6"
                  />
                </span>
                <span>FC Career</span>
                <span className="site-brand-domain">.top</span>
              </Link>

              <ul className="site-nav-list">
                {navigation.map(({ href, label }) => (
                  <li key={href}>
                    <NavLink href={href}>{label}</NavLink>
                  </li>
                ))}
              </ul>

              <div className="site-header-actions">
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
                <a
                  href={APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="go-to-app-button"
                >
                  <span>{t('go_to_app')}</span>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>

                <details className="mobile-navigation lg:hidden">
                  <summary aria-label={t('open_navigation_menu')}>
                    <MenuIcon className="w-5 h-5" />
                  </summary>
                  <ul className="dropdown-content space-y-1">
                    {navigation.map(({ href, label }) => (
                      <li key={href}>
                        <NavLink href={href}>{label}</NavLink>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            </nav>
          </header>

          <main id="main-content" className="flex-grow">
            <div className="site-page-content">{children}</div>
          </main>

          <footer className="site-footer">
            <Footer locale={locale} />
          </footer>
        </div>
        <GoogleAnalytics gaId="G-2SNN4F98MN" />
      </body>
    </html>
  );
}
