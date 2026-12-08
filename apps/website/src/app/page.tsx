import Image from 'next/image';
import Link from 'next/link';
import JsonLd from './components/JsonLd';
import {
  absoluteUrl,
  APP_URL,
  GITHUB_URL,
  pageMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/seo';
import './page.css';

export const metadata = pageMetadata(
  'EA FC Career Mode Player Growth Tracker',
  SITE_DESCRIPTION,
  '/'
);

const features = [
  {
    tag: '01 // SQUAD OVERVIEW',
    image: 'squad',
    height: 920,
    title: 'Your entire squad, ranked by position',
    text: 'Scan ages, secondary positions, Skill Moves, Weak Foot stars, and live position medals across every goalkeeper, defender, midfielder, and forward.',
    bullets: [
      'Gold & silver medals for #1 and #2 leaders at each position',
      'Instant sorting by age, position, OVR, or ceiling potential',
      'Independent squad roster for every FC version & career save',
    ],
    caption: 'PLAYERS ROSTER · POSITION RANKINGS & STAR RATINGS',
    alt: 'Fictional squad roster showing overall ratings, potential, skill moves and position medals',
  },
  {
    tag: '02 // SQUAD SELECTION',
    image: 'career-compare',
    height: 1336,
    title: 'Pick the right starter or transfer target',
    text: 'Line up to three players side by side. Compare positions, current overall, ceiling potential, and key attributes with automatic best-in-row highlights.',
    bullets: [
      'Side-by-side tactical comparison for up to 3 players',
      'Instant highlights on strongest technical & physical stats',
      'Bookmark watched prospects onto your personal shortlist',
    ],
    caption: 'COMPARE HUD · HEAD-TO-HEAD ATTRIBUTE BREAKDOWN',
    alt: 'Three fictional players with their best attributes highlighted',
  },
  {
    tag: '03 // ATTRIBUTE TIMELINE',
    image: 'career-history',
    height: 1380,
    title: 'Follow every point from academy to peak',
    text: 'Trace distinct overall and potential curves across seasons, inspect exact attribute gains between two in-game dates, and preserve departed club legends.',
    bullets: [
      'Dual OVR & POT progression chart with true date spacing',
      'Exact attribute, Skill Move & PlayStyle diffs between dates',
      'Departed & sold players archived in your club history',
    ],
    caption: 'PLAYER TELEMETRY · MULTI-SEASON CURVES & STAT DIFFS',
    alt: 'Fictional player history showing overall, potential and recorded attribute changes',
  },
];

const highlights = [
  {
    code: 'SYS.01',
    title: '100% Free & Open Source',
    subtitle: 'Sign in with Google or email — zero paywalls, zero subscriptions.',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    code: 'LUA.02',
    title: 'Automatic Live Snapshots',
    subtitle: 'Captures squad progression silently as in-game weeks advance.',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    code: 'HUB.03',
    title: 'Multi-Career Timelines',
    subtitle: 'Keep your Road-to-Glory and super-club saves cleanly isolated.',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="6" rx="2" />
        <rect x="3" y="14" width="18" height="6" rx="2" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
        <line x1="7" y1="17" x2="7.01" y2="17" />
      </svg>
    ),
  },
];

const faq = [
  [
    'What is FC Career Top?',
    'A free companion dashboard for EA FC Manager Career Mode. It keeps a structured historical record of your squad so you can follow player development without maintaining a manual spreadsheet.',
  ],
  [
    'What do I need to get started?',
    'A Windows PC, EA FC 24, 25, 26 or 27, a matching Live Editor, and a free FC Career Top account. The setup guide walks you through connecting your career in a couple of minutes.',
  ],
  [
    'Does it work on PlayStation or Xbox?',
    'Collecting career data requires Live Editor on Windows, so console saves cannot connect through this workflow. Once your PC squad has been uploaded, you can check the dashboard in any browser on your phone, tablet or computer.',
  ],
  [
    'How does my squad stay up to date?',
    'Run your personal setup script in Live Editor while your Manager Career Mode save is loaded. It records an initial squad snapshot and then updates automatically as in-game weeks pass while the script is running. Run it again when you reopen the game.',
  ],
  [
    'Can I sign in with Google?',
    'Yes. Choose Google on the login screen, or use an email and password. You can check your Google connection status anytime in Settings.',
  ],
  [
    'Can I keep different careers separate?',
    'Yes. Create separate, named careers within each FC version. Each setup script stays bound to its selected career, while existing data remains safe in your default career.',
  ],
];

const languages = ['English', '简体中文', 'Français', 'Deutsch', '日本語'];

export default function HomePage() {
  return (
    <div className="marketing-shell">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': absoluteUrl('/#website'),
          url: absoluteUrl('/'),
          name: SITE_NAME,
          description: SITE_DESCRIPTION,
          inLanguage: 'en',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': absoluteUrl('/#application'),
          mainEntityOfPage: absoluteUrl('/'),
          name: SITE_NAME,
          url: APP_URL,
          description: SITE_DESCRIPTION,
          applicationCategory: 'GameApplication',
          operatingSystem: 'Web browser; Windows PC for career data collection',
          softwareRequirements:
            'EA FC 24–27 and a compatible Live Editor on Windows',
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
          screenshot: absoluteUrl('/screenshots/career-overview.jpg'),
          featureList: features.map((f) => f.title),
          sameAs: GITHUB_URL,
        }}
      />

      {/* Night-Match Stadium Floodlights & glowing tactical pitch lines */}
      <div className="hero-backdrop" aria-hidden="true">
        <div className="stadium-beam stadium-beam-left" />
        <div className="stadium-beam stadium-beam-right" />
        <div className="stadium-grid-dots" />
        <svg
          className="hero-pitch-svg"
          viewBox="0 0 1200 600"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
        >
          <rect
            x="40"
            y="24"
            width="1120"
            height="536"
            rx="10"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <line
            x1="600"
            y1="24"
            x2="600"
            y2="560"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <circle
            cx="600"
            cy="292"
            r="104"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <circle cx="600" cy="292" r="4" fill="currentColor" />
          <rect
            x="40"
            y="152"
            width="160"
            height="280"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <rect
            x="1000"
            y="152"
            width="160"
            height="280"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M 200 220 A 76 76 0 0 1 200 364"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M 1000 220 A 76 76 0 0 0 1000 364"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </svg>
      </div>

      <div className="marketing-page max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        {/* HERO */}
        <section className="marketing-hero">
          <div className="marketing-hero-copy">
            <div className="hero-pill">
              <span className="hero-pill-dot" aria-hidden="true" />
              <span>EA FC 24–27 // MANAGER CAREER TELEMETRY</span>
            </div>

            <h1>
              Your squad has a story.
              <br />
              <span>See how it grows.</span>
            </h1>

            <p className="marketing-lead">
              Automatic squad snapshots, wonderkid growth curves, and
              head-to-head attribute scouting for every Manager Career save —
              zero manual spreadsheets.
            </p>

            <div className="marketing-actions">
              <a className="marketing-button marketing-primary" href={APP_URL}>
                <span>Start tracking for free</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <Link className="marketing-button" href="/get-started">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 3.5H13M3 8H13M3 12.5H9.5"
                    stroke="#2df879"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Read setup guide</span>
              </Link>
            </div>

            <div className="hero-meta-row" aria-label="Platform details">
              <span className="meta-chip">Windows + Live Editor</span>
              <span className="meta-chip">Desktop & Mobile Web</span>
              <span className="meta-chip meta-chip-gold">Free Forever</span>
            </div>
          </div>

          <figure className="hero-stage-wrapper">
            <div className="hero-stage">
              <div className="hero-stage-glow" aria-hidden="true" />

              {/* Top-right floating telemetry chip */}
              <div className="hero-sync-chip" aria-hidden="true">
                <span className="sync-chip-pulse" />
                <span>LUA ENGINE · AUTO-SYNC ACTIVE</span>
              </div>

              <div className="stage-window">
                <div className="stage-window-bar" aria-hidden="true">
                  <div className="stage-window-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="stage-window-title">
                    NORTHBRIDGE ACADEMY // CAREER HUB
                  </div>
                  <div className="stage-window-status">● LIVE</div>
                </div>
                <div className="stage-media-wrap">
                  <Image
                    src="/screenshots/career-overview.jpg"
                    width={1265}
                    height={920}
                    alt="Current Career hub with fictional player growth leaders"
                    priority
                  />
                </div>
              </div>

              {/* Floating EA FC Wonderkid Scout Card */}
              <div className="hero-stat-callout" aria-hidden="true">
                <div className="callout-crest">
                  <span className="crest-ovr">71</span>
                  <span className="crest-pos">ST</span>
                </div>
                <div className="callout-info">
                  <div className="callout-top-row">
                    <span className="callout-name">ALEX REED</span>
                    <span className="callout-wonderkid">★ 91 POT</span>
                  </div>
                  <div className="callout-ratings">
                    <span>OVR 64 → 71</span>
                    <em className="callout-delta">+7</em>
                    <span className="callout-sub">SEASON BREAKTHROUGH</span>
                  </div>
                  <div className="callout-bar">
                    <div className="callout-bar-fill" />
                  </div>
                </div>
              </div>
            </div>
            <figcaption>
              CAREER HUB · FICTIONAL SQUAD TELEMETRY
            </figcaption>
          </figure>
        </section>

        {/* TACTICAL BENTO HIGHLIGHTS */}
        <section
          className="marketing-highlights"
          aria-label="Key product advantages"
        >
          {highlights.map((item) => (
            <div className="highlight-card" key={item.title}>
              <div className="highlight-card-top">
                <div className="highlight-icon">{item.icon}</div>
                <span className="highlight-code">{item.code}</span>
              </div>
              <strong>{item.title}</strong>
              <span>{item.subtitle}</span>
            </div>
          ))}
        </section>

        {/* FEATURES */}
        <section
          className="marketing-features"
          aria-labelledby="features-heading"
        >
          <div className="marketing-section-title">
            <p className="marketing-eyebrow">{'// TACTICAL SQUAD INTELLIGENCE'}</p>
            <h2 id="features-heading">More than today’s overall rating.</h2>
            <p className="marketing-section-sub">
              Every snapshot builds a high-definition timeline of how match
              minutes, training plans, and dynamic potential transform your
              players across seasons.
            </p>
          </div>

          <div className="feature-list">
            {features.map((feature, index) => (
              <article
                className={`marketing-feature ${
                  index % 2 === 1 ? 'marketing-feature-reverse' : ''
                }`}
                key={feature.image}
              >
                <div className="feature-copy">
                  <span className="feature-tag">{feature.tag}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <ul className="feature-bullets">
                    {feature.bullets.map((bullet) => (
                      <li key={bullet}>
                        <span className="bullet-check" aria-hidden="true">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M2.2 6.2L4.8 8.8L9.8 3.4"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <figure className="feature-stage">
                  <div className="feature-stage-canvas">
                    <div className="feature-stage-bar" aria-hidden="true">
                      <span className="bar-led" />
                      <span>{feature.caption}</span>
                    </div>
                    <div className="stage-media-wrap">
                      <Image
                        src={`/screenshots/${feature.image}.jpg`}
                        width={1265}
                        height={feature.height}
                        alt={feature.alt}
                        sizes="(max-width: 767px) 100vw, 680px"
                      />
                    </div>
                  </div>
                </figure>
              </article>
            ))}
          </div>
        </section>

        {/* CYBER-STADIUM COMMAND DECK SETUP */}
        <section className="marketing-setup" id="how-it-works">
          <div className="setup-laser-line" aria-hidden="true" />
          <svg
            className="setup-pitch-motif"
            viewBox="0 0 360 360"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="320"
              cy="40"
              r="120"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="320"
              cy="40"
              r="210"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="320"
              cy="40"
              r="300"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>

          <div className="setup-header">
            <div>
              <p className="marketing-eyebrow">{'// 2-MINUTE KICKOFF PROTOCOL'}</p>
              <h2>Connect once. Keep playing.</h2>
              <p className="setup-lead">
                Paste your personal Lua script into Live Editor when loading
                your save. FC Career Top streams squad updates silently in the
                background while you play matches.
              </p>
            </div>
            <div
              className="setup-versions"
              aria-label="Supported game versions"
            >
              {['FC 24', 'FC 25', 'FC 26', 'FC 27'].map((ver) => (
                <span key={ver} className="version-chip">
                  {ver}
                </span>
              ))}
            </div>
          </div>

          <ol className="setup-steps">
            <li>
              <div className="step-top">
                <span className="step-num">01</span>
                <span className="step-watermark" aria-hidden="true">
                  01
                </span>
              </div>
              <strong>Create your account</strong>
              <p>Sign in instantly with Google or register with your email.</p>
            </li>
            <li>
              <div className="step-top">
                <span className="step-num">02</span>
                <span className="step-watermark" aria-hidden="true">
                  02
                </span>
              </div>
              <strong>Connect your PC career</strong>
              <p>
                Select your FC edition, copy your career script, and run it in
                Live Editor.
              </p>
            </li>
            <li>
              <div className="step-top">
                <span className="step-num">03</span>
                <span className="step-watermark" aria-hidden="true">
                  03
                </span>
              </div>
              <strong>Watch wonderkids rise</strong>
              <p>
                Track live OVR breakthroughs, potential jumps, and season graphs
                anytime.
              </p>
            </li>
          </ol>

          <div className="setup-footer">
            <Link
              className="marketing-button marketing-primary"
              href="/get-started"
            >
              <span>Walk through the setup</span>
              <span aria-hidden="true">→</span>
            </Link>
            <span className="setup-note">
              Windows PC + Live Editor · Zero game files modified
            </span>
          </div>
        </section>

        {/* MOBILE & MULTI-LANGUAGE SHOWCASE */}
        <section className="marketing-access">
          <div className="access-copy">
            <p className="marketing-eyebrow">{'// SECOND-SCREEN COMPANION'}</p>
            <h2>Your club, in your pocket.</h2>
            <p>
              Sync from your Windows gaming rig, then scout your squad from your
              phone on the couch, on your commute, or as a live tactical second
              screen during Transfer Deadline Day.
            </p>
            <p>
              Every career timeline, shortlisted prospect, and departed legend
              stays synced to your account across devices.
            </p>

            <div className="language-pills" aria-label="Supported app languages">
              {languages.map((lang) => (
                <span key={lang} className="language-pill">
                  {lang}
                </span>
              ))}
            </div>

            <div className="mt-8">
              <Link className="marketing-button" href="/get-started">
                <span>Connect your career</span>
                <span className="text-[#2df879]" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>

          <figure className="mobile-showcase">
            <div className="mobile-aura-emerald" aria-hidden="true" />
            <div className="mobile-aura-gold" aria-hidden="true" />
            <div className="phone-frame">
              <div className="phone-notch" aria-hidden="true" />
              <div className="phone-screen">
                <Image
                  src="/screenshots/career-mobile.jpg"
                  width={390}
                  height={1220}
                  alt="Current Career hub on a narrow phone screen"
                />
              </div>
            </div>
            <figcaption>MOBILE WEB HUD · NO APP STORE INSTALL NEEDED</figcaption>
          </figure>
        </section>

        {/* FAQ */}
        <section className="marketing-faq" aria-labelledby="faq-heading">
          <div className="faq-header">
            <p className="marketing-eyebrow">{'// BRIEFING & FAQ'}</p>
            <h2 id="faq-heading">A few things to know</h2>
          </div>
          <div className="faq-list">
            {faq.map(([question, answer]) => (
              <details key={question} className="faq-item">
                <summary>
                  <span>{question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 3.25V12.75M3.25 8H12.75"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* FINAL STADIUM TUNNEL CTA */}
        <section className="marketing-final">
          <div className="final-spotlight" aria-hidden="true" />
          <div className="final-badge">★ READY FOR KICKOFF</div>
          <h2>Start following your squad’s progress.</h2>
          <p>
            Free to use. Built for Manager Career Mode players. Open-source on
            GitHub.
          </p>
          <div className="marketing-actions">
            <a className="marketing-button marketing-primary" href={APP_URL}>
              <span>Open FC Career Top</span>
              <span aria-hidden="true">↗</span>
            </a>
            <Link className="marketing-button" href="/get-started">
              Setup guide
            </Link>
            <a
              className="marketing-button"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>Explore on GitHub</span>
            </a>
          </div>
        </section>

        <p className="marketing-disclaimer">
          FC Career Top is an independent community project and is not
          affiliated with Electronic Arts. Screenshots show fictional players
          and illustrative career data.
        </p>
      </div>
    </div>
  );
}
