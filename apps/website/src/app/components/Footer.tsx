import Image from 'next/image';
import Link from 'next/link';
import { APP_URL, GITHUB_URL } from '@/lib/seo';

const Footer = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
        <div className="md:col-span-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white font-bold text-lg tracking-tight no-underline"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white p-1 shadow-[0_0_14px_rgba(45,248,121,0.28)]">
              <Image
                src="/logo.svg"
                alt="FC Career Top"
                width={24}
                height={24}
                className="w-5 h-5"
              />
            </span>
            <span>FC Career Top</span>
          </Link>
          <p className="mt-3 text-sm text-[#869f90] leading-relaxed max-w-sm">
            Tactical squad archive and player development telemetry for EA FC
            Manager Career Mode on Windows.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['100% Free', 'Auto Lua Sync', 'Open Source'].map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-[#0d1c14] text-[#39ff84] border border-[#2df879]/25"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-widest text-[#688273]">
            Product
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li>
              <a
                href={APP_URL}
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Open Dashboard ↗
              </a>
            </li>
            <li>
              <Link
                href="/get-started"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Setup Guide
              </Link>
            </li>
            <li>
              <Link
                href="/change-logs"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Changelog
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-widest text-[#688273]">
            Community & Legal
          </h3>
          <ul className="mt-3 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
            <li>
              <Link
                href="/posts"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Articles
              </Link>
            </li>
            <li>
              <Link
                href="/privacy"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Privacy
              </Link>
            </li>
            <li>
              <Link
                href="/contact-us"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Contact & Help
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                Terms
              </Link>
            </li>
            <li>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                GitHub ↗
              </a>
            </li>
            <li>
              <Link
                href="/user-statistics"
                className="text-[#bdd0c4] hover:text-[#2df879] transition-colors"
              >
                User Statistics
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#667d70]">
        <p>© {new Date().getUTCFullYear()} FC Career Top. All rights reserved.</p>
        <p className="text-center sm:text-right">
          Independent community project · Not affiliated with Electronic Arts.
        </p>
      </div>
    </div>
  );
};

export default Footer;
