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

}
