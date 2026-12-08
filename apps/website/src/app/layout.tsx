import './globals.css';
import './fonts.css';
import NavLink from '@/app/components/NavLink';
import Link from 'next/link';
import Footer from './components/Footer';
import Image from 'next/image';
import { GoogleAnalytics } from '@next/third-parties/google';
import { MenuIcon } from '@/constant/icons';
import type { Metadata } from 'next';
import { APP_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  icons: { icon: '/logo.svg' },
};

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/get-started', label: 'Get Started' },
  { href: '/change-logs', label: 'Changes' },
  { href: '/posts', label: 'Articles' },
  { href: '/contact-us', label: 'Contact' },
];

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="flex flex-col min-h-screen">
          <header className="site-header">
            <nav aria-label="Main navigation" className="site-header-inner">
              <Link href="/" className="site-brand">
                <span className="site-brand-mark">
                  <Image
                    src="/logo.svg"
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
                <a
                  href={APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="go-to-app-button"
                >
                  <span>Open App</span>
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
                  <summary aria-label="Open navigation menu">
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
            {children}
          </main>

          <footer className="site-footer">
            <Footer />
          </footer>
        </div>
        <GoogleAnalytics gaId="G-2SNN4F98MN" />
      </body>
    </html>
  );
};

export default Layout;
