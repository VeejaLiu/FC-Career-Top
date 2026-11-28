import { type SiteLocale, localizedPath, translator } from '@/lib/i18n';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/app/components/Breadcrumbs';
import { APP_URL, GITHUB_URL } from '@/lib/seo';

export function SetupContent({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const steps = [
    [t('open_your_career'), t('launch_fc_with_the_matching')],
    [t('copy_and_run_your_script'), t('open_get_started_in_the')],
    [t('view_your_squad'), t('your_first_upload_appears_automatically')],
  ];
  const help = [
    [t('my_squad_is_not_showing'), t('check_the_selected_fc_version')],
    [t('i_want_to_follow_more'), t('create_a_named_career_for')],
    [t('can_i_see_past_attributes'), t('open_a_players_growth_history')],
    [t('i_changed_my_upload_key'), t('copy_a_fresh_script_from')],
    [t('a_small_window_appears_during'), t('some_older_live_editor_versions')],
  ];

  return (
    <article className="container mx-auto max-w-4xl px-4 py-8 leading-relaxed">
      <Breadcrumbs
        title={t('setup_guide')}
        path={localizedPath(locale, '/get-started')}
        homeLabel={t('home')}
        homePath={localizedPath(locale, '/')}
        label={t('breadcrumb')}
      />
      <h1 className="text-3xl sm:text-4xl font-bold">
        {t('your_career_connected')}
      </h1>
      <p className="mt-4 text-gray-600 dark:text-gray-300">
        {t('set_up_on_a_windows')}
      </p>
      <div className="mt-6 rounded-xl bg-green-50 border border-green-100 p-5 text-gray-800">
        <strong>{t('before_you_start')}</strong>
        <p className="mt-2 text-sm">{t('ea_fc_2427_windows_matching')}</p>
        <p className="mt-2 text-sm">{t('sign_in_with_google_or_3')}</p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          {[24, 25, 26, 27].map((version) => (
            <a
              key={version}
              className="underline underline-offset-4 text-green-800"
              href={`https://github.com/xAranaktu/FC-${version}-Live-Editor`}
            >
              FC {version} Live Editor ↗
            </a>
          ))}
        </div>
      </div>
      <ol className="mt-8 space-y-4">
        {steps.map(([title, text], index) => (
          <li
            className="flex gap-4 rounded-xl border border-gray-200 dark:border-gray-700 p-5"
            key={title}
          >
            <span className="flex-none flex items-center justify-center rounded-full bg-green-100 text-green-800 w-8 h-8 text-sm font-semibold">
              {index + 1}
            </span>
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
        {t('run_the_script_again_after')}
      </p>
      <a
        className="inline-flex mt-6 rounded-lg bg-[#20824d] hover:bg-[#196a3e] text-white px-5 py-3 text-sm font-semibold"
        href={`${APP_URL}/get-started`}
      >
        {t('open_connection_guide_')}
      </a>
      <figure className="mt-8">
        <Image
          src="/screenshots/setup.jpg"
          alt={t('setup_screenshot')}
          width={1280}
          height={590}
          className="rounded-xl border border-gray-200 w-full h-auto"
        />
        <figcaption className="text-xs text-gray-500 mt-2">
          {t('what_to_expect_after_connecting')}
        </figcaption>
      </figure>
      <section className="mt-10" aria-labelledby="explore-title">
        <h2 id="explore-title" className="text-2xl font-semibold">
          {t('find_your_way_around')}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4 mt-5">
          {[
            [t('save_management'), t('manage_your_saves')],
            [t('players'), t('your_squad_trends_and_each')],
            [t('get_started'), t('your_careers_script_and_upload')],
          ].map(([title, text]) => (
            <div key={title} className="border-t border-gray-200 pt-4">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section id="troubleshooting" className="mt-10 scroll-mt-20">
        <h2 className="text-2xl font-semibold mb-4">{t('need_a_hand')}</h2>
        {help.map(([question, answer]) => (
          <details
            className="border-b border-gray-200 dark:border-gray-700 py-4"
            key={question}
          >
            <summary className="cursor-pointer font-medium">{question}</summary>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              {answer}
            </p>
          </details>
        ))}
        <p className="mt-6 text-sm">
          <Link href={localizedPath(locale, '/contact-us')} className="underline">
            {t('contact_us')}
          </Link>{' '}
          {t('or')}{' '}
          <a href={`${GITHUB_URL}/issues`} className="underline">
            {t('open_a_github_issue')}
          </a>
          {t('_remove_private_keys_from')}
        </p>
      </section>
    </article>
  );
}
