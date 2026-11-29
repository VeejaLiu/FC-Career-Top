import Link from 'next/link';
import { type SiteLocale, localizedPath, translator } from '@/lib/i18n';

const Footer = ({ locale }: { locale: SiteLocale }) => {
  const t = translator(locale);
  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <div className="my-2 flex flex-wrap justify-center gap-x-4 gap-y-1 font-medium">
        <span>{t('free')}</span>
        <span>{t('automatic')}</span>
        <span>{t('community_project')}</span>
      </div>
      <div className="flex flex-wrap justify-center gap-4 text-sm my-3">
        <Link href={localizedPath(locale, '/get-started')}>
          {t('setup_guide')}
        </Link>
        <Link href={localizedPath(locale, '/posts')}>{t('articles')}</Link>
        <Link href={localizedPath(locale, '/contact-us')}>{t('contact')}</Link>
        <Link href={localizedPath(locale, '/privacy')}>{t('privacy')}</Link>
        <Link href={localizedPath(locale, '/terms')}>{t('terms')}</Link>
        <Link href="/refund">
          {locale === 'zh-CN' || locale === 'zh-TW' ? '退款政策' : 'Refund policy'}
        </Link>
        <Link href={localizedPath(locale, '/user-statistics')}>{t('user_statistics')}</Link>
      </div>
      <div className="text-sm text-gray-400">
        © {new Date().getUTCFullYear()} FC Career Top.{' '}
        {t('all_rights_reserved')}
      </div>
    </div>
  );
};

export default Footer;
