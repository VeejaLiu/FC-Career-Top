import { type SiteLocale, localizedPath, translator } from '@/lib/i18n';
import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/app/components/JsonLd';
import { absoluteUrl, APP_URL, GITHUB_URL, SITE_NAME } from '@/lib/seo';
import '@/app/page.css';

export function HomeContent({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const homeUrl = absoluteUrl(localizedPath(locale, '/'));
  const features = [
    {
      image: 'growth',
      height: 800,
      title: t('see_who_is_improving'),
      text: t('growth_trends'),
      alt: t('growth_screenshot'),
    },
    {
      image: 'player-detail',
      height: 800,
      title: t('follow_the_whole_journey'),
      text: t('distinct_rating_and_potential_lines'),
      alt: t('player_detail_screenshot'),
    },
  ];
  const faq = [
    [t('what_is_fc_career_top'), t('a_free_companion_dashboard_for')],
    [t('what_do_i_need_to'), t('a_windows_pc_ea_fc')],
    [
      t('does_it_work_on_playstation'),
      t('collecting_career_data_requires_live'),
    ],
    [t('how_does_my_squad_stay'), t('run_your_personal_setup_script')],
    [t('can_i_sign_in_with'), t('yes_choose_google_on_the')],
    [
      t('can_i_keep_different_careers'),
      t('create_separate_named_careers_within'),
    ],
  ];

  return (
    <div className="marketing-page container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${homeUrl}#website`,
          url: homeUrl,
          name: SITE_NAME,
          description: t('follow_your_squads_story_in'),
          inLanguage: locale,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': `${homeUrl}#application`,
          mainEntityOfPage: homeUrl,
          name: SITE_NAME,
          url: APP_URL,
          description: t('follow_your_squads_story_in'),
          applicationCategory: 'GameApplication',
          operatingSystem: t('web_browser_windows_pc_for'),
          softwareRequirements: t('ea_fc_2427_and_a'),
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
          screenshot: absoluteUrl('/screenshots/squad.jpg'),
          featureList: features.map((f) => f.title),
          sameAs: GITHUB_URL,
        }}
      />
      <section className="marketing-hero">
        <div>
          <p className="marketing-eyebrow">{t('for_ea_fc_manager_career')}</p>
          <h1>
            {t('your_squad_has_a_story')}
            <br />
            <span>{t('see_how_it_grows')}</span>
          </h1>
          <p className="marketing-lead">
            {t('track_player_growth_across_saves')}
          </p>
          <div className="marketing-actions">
            <a className="marketing-button marketing-primary" href={APP_URL}>
              {t('start_tracking_for_free')}
            </a>
          </div>
          <p className="marketing-requirement">
            {t('connect_your_career_on_windows')}
          </p>
        </div>
        <figure className="marketing-hero-image">
          <Image
            src="/screenshots/squad.jpg"
            width={1280}
            height={800}
            alt={t('squad_screenshot')}
            priority
          />
          <figcaption>{t('illustrative_squad_view')}</figcaption>
        </figure>
      </section>
      <div className="marketing-highlights">
        <div>
          <strong>{t('free_to_use')}</strong>
          <span>{t('start_with_google_or_email')}</span>
        </div>
        <div>
          <strong>{t('automatic_snapshots')}</strong>
          <span>{t('less_manual_record_keeping')}</span>
        </div>
        <div>
          <strong>{t('your_own_career')}</strong>
          <span>{t('track_what_happens_in_your')}</span>
        </div>
      </div>
      <section
        className="marketing-features"
        aria-labelledby="features-heading"
      >
        <div className="marketing-section-title">
          <p className="marketing-eyebrow">{t('know_your_squad')}</p>
          <h2 id="features-heading">{t('more_than_todays_overall_rating')}</h2>
        </div>
        {features.map((feature, index) => (
          <article
            className={`marketing-feature ${index % 2 ? 'marketing-feature-reverse' : ''}`}
            key={feature.image}
          >
            <div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
            <figure>
              <Image
                src={`/screenshots/${feature.image}.jpg`}
                width={1280}
                height={feature.height}
                alt={feature.alt}
                sizes="(max-width: 767px) 100vw, 700px"
              />
              <figcaption>{t('illustrative_interface')}</figcaption>
            </figure>
          </article>
        ))}
      </section>
      <section className="marketing-setup" id="how-it-works">
        <p className="marketing-eyebrow">{t('a_simple_routine')}</p>
        <h2>{t('connect_once_keep_playing')}</h2>
        <p>{t('run_the_setup_script_each')}</p>
        <ol>
          <li>
            <span>01</span>
            <strong>{t('create_your_account')}</strong>
            <p>{t('sign_in_with_google_or')}</p>
          </li>
          <li>
            <span>02</span>
            <strong>{t('connect_your_pc_career')}</strong>
            <p>{t('select_your_fc_version_and')}</p>
          </li>
          <li>
            <span>03</span>
            <strong>{t('watch_your_players_develop')}</strong>
            <p>{t('check_your_squad_growth_charts')}</p>
          </li>
        </ol>
        <Link
          className="marketing-button marketing-primary"
          href={localizedPath(locale, '/get-started')}
        >
          {t('walk_through_the_setup')}
        </Link>
      </section>
      <section className="marketing-access">
        <div>
          <p className="marketing-eyebrow">{t('made_for_your_routine')}</p>
          <h2>{t('your_career_wherever_you_check')}</h2>
          <p>{t('the_dashboard_fits_your_phone')}</p>
          <p>{t('sign_in_with_google_or_2')}</p>
        </div>
        <figure className="marketing-mobile">
          <Image
            src="/screenshots/mobile.jpg"
            width={390}
            height={844}
            alt={t('mobile_screenshot')}
          />
          <figcaption>{t('illustrative_mobile_view')}</figcaption>
        </figure>
      </section>
      <section className="marketing-faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">{t('a_few_things_to_know')}</h2>
        {faq.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section className="marketing-final">
        <h2>{t('start_following_your_squads_progress')}</h2>
        <p>{t('free_to_use_built_for')}</p>
        <div className="marketing-actions">
          <a className="marketing-button marketing-primary" href={APP_URL}>
            {t('open_fc_career_top')}
          </a>
          <a className="marketing-button" href={GITHUB_URL}>
            {t('explore_on_github')}
          </a>
          <Link className="marketing-button" href={localizedPath(locale, '/contact-us')}>
            {t('get_help')}
          </Link>
        </div>
      </section>
      <p className="marketing-disclaimer">{t('fc_career_top_is_an')}</p>
    </div>
  );
}
