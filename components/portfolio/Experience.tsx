'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

const REELAY_LIVE = 'https://reelay-r1eg.onrender.com/login';

const STAGES = [
  {
    no: '01',
    label: 'Campaigns',
    text: 'Finding campaigns, understanding the opportunities, rates and what each campaign requires.',
  },
  {
    no: '02',
    label: 'Selection',
    text: 'Judging campaign fit, content potential and the requirements to take part.',
  },
  {
    no: '03',
    label: 'Clippers',
    text: 'Recruiting and coordinating clippers, sharing briefs and keeping output consistent.',
  },
  {
    no: '04',
    label: 'Distribution',
    text: 'Running pages, coordinating publishing and distributing clips across accounts.',
  },
  {
    no: '05',
    label: 'Economics',
    text: 'Tracking campaign rates, views, RPM and payouts to understand the economics of the operation.',
  },
  {
    no: '06',
    label: 'Operations',
    text: 'Turning the process into a repeatable system and coordinating the whole workflow.',
  },
];

/** The bridge pairs each hand-run step with the matching step in Reelay. */
const BRIDGE = [
  { no: '01', by: 'Find the campaign', in: 'Paste a TikTok link or upload a clip' },
  { no: '02', by: 'Brief the team on the rules', in: 'Set the cover, caption and publishing time' },
  { no: '03', by: 'Ship the clips on the pages', in: 'Publish as a Reel, or confirm by hand' },
  { no: '04', by: 'Check the numbers', in: 'Queue, posted record and calendar' },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setDisplay(value);
      return;
    }
    setDisplay(0);

    let raf = 0;
    const run = () => {
      if (started.current) return;
      started.current = true;
      const duration = 1100;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(eased * value));
        if (p < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className="pf-xp__count" aria-label={`${value}${suffix}`}>
      <span aria-hidden="true">
        {display}
        {suffix}
      </span>
    </span>
  );
}

const VIEW_BARS = [14, 20, 17, 26, 22, 32, 28, 38, 33, 44, 39, 50, 45, 56, 51, 62, 57, 70];
const FOLLOW_RINGS = [14, 27, 40, 53, 66];

/** Small editorial marks that show the scale behind each figure. */
function MetricGraphic({ kind }: { kind: 'team' | 'views' | 'followers' }) {
  if (kind === 'team') {
    return (
      <svg className="pf-xp__graphic pf-xp__graphic--team" viewBox="0 0 176 78" aria-hidden="true" focusable="false">
        {Array.from({ length: 90 }, (_, i) => (
          <circle
            key={i}
            cx={6 + (i % 10) * 18}
            cy={6 + Math.floor(i / 10) * 8}
            r={2.6}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </svg>
    );
  }

  if (kind === 'views') {
    return (
      <svg className="pf-xp__graphic pf-xp__graphic--views" viewBox="0 0 184 78" aria-hidden="true" focusable="false">
        {VIEW_BARS.map((height, i) => (
          <rect
            key={i}
            x={2 + i * 10}
            y={74 - height}
            width={5.5}
            height={height}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg className="pf-xp__graphic pf-xp__graphic--followers" viewBox="0 0 184 78" aria-hidden="true" focusable="false">
      {FOLLOW_RINGS.map((r, i) => (
        <path
          key={r}
          d={`M ${92 - r} 74 A ${r} ${r} 0 0 1 ${92 + r} 74`}
          pathLength={1}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
      <circle cx={92} cy={74} r={3} />
    </svg>
  );
}

/** Chapter 01 — the six stages of the operation, as an editorial composition. */
const ANALYTICS_SHOTS = [
  { src: '/images/analytics/analytics-1.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-2.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-3.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-4.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-5.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-6.webp', alt: 'Historical clipping analytics screenshot' },
  { src: '/images/analytics/analytics-7.webp', alt: 'Historical clipping analytics screenshot' },
];

/** Continuous horizontal showcase of historical clipping analytics. */
function AnalyticsShowcase() {
  const ref = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0, rootMargin: '0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = viewport?.querySelector<HTMLElement>('.pf-analytics__track');
    if (!viewport || !track) return;
    const pause = () => {
      track.style.animationPlayState = 'paused';
    };
    const resume = () => {
      track.style.animationPlayState = 'running';
    };
    viewport.addEventListener('touchstart', pause, { passive: true });
    viewport.addEventListener('touchend', resume, { passive: true });
    viewport.addEventListener('touchcancel', resume, { passive: true });
    return () => {
      viewport.removeEventListener('touchstart', pause);
      viewport.removeEventListener('touchend', resume);
      viewport.removeEventListener('touchcancel', resume);
    };
  }, []);

  return (
    <section
      ref={ref}
      className={`pf-analytics ${inView ? 'is-inview' : ''}`}
      aria-labelledby="pf-analytics-title"
    >
      <div className="pf-analytics__head">
        <span className="pf-mono pf-analytics__eyebrow">Operating notes</span>
        <h4 id="pf-analytics-title" className="pf-analytics__title">
          BEHIND THE NUMBERS.
        </h4>
        <p className="pf-analytics__sub">A closer look at the performance behind the operation.</p>
      </div>
      <div ref={viewportRef} className="pf-analytics__viewport" aria-label="Historical clipping analytics screenshots">
        <div className="pf-analytics__track">
          <div className="pf-analytics__set">
            {ANALYTICS_SHOTS.map((shot, index) => (
              <figure key={index} className="pf-analytics__item">
                <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
              </figure>
            ))}
          </div>
          <div className="pf-analytics__set" aria-hidden="true">
            {ANALYTICS_SHOTS.map((shot, index) => (
              <figure key={`dup-${index}`} className="pf-analytics__item">
                <img src={shot.src} alt="" loading="lazy" decoding="async" />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ClippingTimeline() {
  return (
    <div className="pf-timeline">
      <div className="pf-timeline__intro" data-reveal="fade">
        <div>
          <span className="pf-mono pf-timeline__eyebrow">Operating notes</span>
          <p className="pf-timeline__heading">Six parts of the operation.</p>
        </div>
        <p className="pf-mono pf-timeline__hint">Campaigns to operations</p>
      </div>

      <ol className="pf-timeline__grid" aria-label="Six stages of the clipping operation">
        {STAGES.map((item, index) => (
          <li
            key={item.no}
            className="pf-timeline__stage-item"
            data-reveal="fade"
            style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
          >
            <span className="pf-timeline__no">{item.no}</span>
            <h4 className="pf-timeline__label">{item.label}</h4>
            <p className="pf-timeline__text">{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Experience() {
  return (
    <section className="pf-experience" id="experience" aria-labelledby="pf-experience-title">
      <div className="pf-experience__top pf-mono" data-reveal="fade">
        <span>05 / Experience</span>
        <span>Products and operations</span>
      </div>

      <div className="pf-experience__headline">
        <h2 id="pf-experience-title" data-reveal="lines">
          <span className="pf-t-line">
            <span className="pf-t-word">WHERE THE WORK</span>{' '}
            <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
              <em>happens.</em>
            </span>
          </span>
        </h2>
        <p data-reveal="fade" style={{ '--reveal-delay': '110ms' } as CSSProperties}>
          Two sides of my work: building digital products and growing digital content operations.
        </p>
      </div>

      {/* Chapter 01 — Independent building */}
      <article className="pf-xp" aria-labelledby="pf-xp-indie-title">
        <header className="pf-xp__head">
          <div className="pf-xp__index" data-reveal="fade">
            <span className="pf-xp__no">01</span>
            <span className="pf-xp__kicker pf-mono">Independent building</span>
            <span className="pf-xp__state">In progress</span>
          </div>

          <h3 id="pf-xp-indie-title" className="pf-xp__title" data-reveal="lines">
            <span className="pf-t-line">
              <span className="pf-t-word">INDEPENDENT</span>{' '}
              <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
                <em>building.</em>
              </span>
            </span>
          </h3>
        </header>

        <div className="pf-xp__indie-grid">
          <div className="pf-xp__indie-copy" data-reveal="fade" style={{ '--reveal-delay': '80ms' } as CSSProperties}>
            <p>
              I build my own products. Reelay takes a TikTok link or upload and handles the cover, caption and publishing
              time, then publishes the Reel to Instagram. Alongside it I test automation workflows, AI API integrations
              and Android assistant concepts.
            </p>
          </div>

          <aside className="pf-xp__feature" data-reveal="fade" style={{ '--reveal-delay': '140ms' } as CSSProperties}>
            <span>Featured product</span>
            <strong>Reelay</strong>
            <p>TikTok-to-Instagram Reels console.</p>
            <span className="pf-xp__feature-state">Live</span>
            <a href="#work" className="pf-text-link">
              See the Reelay case study <span aria-hidden="true">↘</span>
            </a>
            <a
              className="pf-text-link"
              href={REELAY_LIVE}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open live app <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </article>

      {/* Connection between the two chapters */}
      <div className="pf-bridge" data-reveal="fade" role="group" aria-label="Connection between the two chapters">
        <div className="pf-bridge__top pf-mono">
          <span>Connection / 01 → 02</span>
          <span>Same pipeline. Now in software.</span>
        </div>
        <div className="pf-bridge__lanes pf-mono" aria-hidden="true">
          <span>In Reelay</span>
          <span>By hand</span>
        </div>
        <ol className="pf-bridge__list">
          {BRIDGE.map((pair, index) => (
            <li key={pair.no} style={{ '--i': index } as CSSProperties}>
              <span className="pf-bridge__in">
                <b className="pf-mono" aria-hidden="true">
                  {pair.no}
                </b>
                {pair.in}
              </span>
              <span className="pf-bridge__link" aria-hidden="true">
                <i />
              </span>
              <span className="pf-bridge__by">
                <b className="pf-mono" aria-hidden="true">
                  {pair.no}
                </b>
                {pair.by}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Chapter 02 — Digital content operations */}
      <article className="pf-xp pf-xp--ops" aria-labelledby="pf-xp-ops-title">
        <header className="pf-xp__head">
          <div className="pf-xp__index" data-reveal="fade">
            <span className="pf-xp__no">02</span>
            <span className="pf-xp__kicker pf-mono">Digital content operations</span>
            <span className="pf-xp__state">Ongoing · historical figures</span>
          </div>

          <h3 id="pf-xp-ops-title" className="pf-xp__title" data-reveal="lines">
            <span className="pf-t-line">
              <span className="pf-t-word">BUILDING A</span>
            </span>
            <span className="pf-t-line">
              <span className="pf-t-word">CLIPPING</span>{' '}
              <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
                <em>operation.</em>
              </span>
            </span>
          </h3>

          <p className="pf-xp__sub" data-reveal="fade" style={{ '--reveal-delay': '80ms' } as CSSProperties}>
            From individual clips to coordinated distribution.
          </p>
        </header>

        <div className="pf-xp__lede-grid">
          <p className="pf-xp__lede" data-reveal="fade" style={{ '--reveal-delay': '100ms' } as CSSProperties}>
            I started as an individual clipper on Whop campaigns and later ran my own operation, <strong>GlobClips</strong>.
            I found the campaigns, recruited and coordinated clippers, ran pages, planned distribution and tracked the money.
            I am continuing to develop this side of my work.
          </p>
          <aside className="pf-xp__context" data-reveal="fade" style={{ '--reveal-delay': '140ms' } as CSSProperties}>
            <span>Context</span>
            <p>
              The figures below are from my clipping years. They describe one stage of the operation and are historical,
              not current totals.
            </p>
          </aside>
        </div>

        <div className="pf-xp__metrics" role="group" aria-label="Scale of the clipping operation">
          <div className="pf-xp__metric" data-reveal="fade" style={{ '--reveal-delay': '80ms' } as CSSProperties}>
            <span className="pf-xp__metric-no">Metric / 01</span>
            <span className="pf-xp__metric-value">
              <AnimatedNumber value={90} />
            </span>
            <span className="pf-xp__metric-label">Experienced clippers coordinated at one stage</span>
            <MetricGraphic kind="team" />
          </div>
          <div className="pf-xp__metric" data-reveal="fade" style={{ '--reveal-delay': '140ms' } as CSSProperties}>
            <span className="pf-xp__metric-no">Metric / 02</span>
            <span className="pf-xp__metric-value">
              <AnimatedNumber value={185} suffix="m+" />
            </span>
            <span className="pf-xp__metric-label">Views delivered</span>
            <MetricGraphic kind="views" />
          </div>
          <div className="pf-xp__metric" data-reveal="fade" style={{ '--reveal-delay': '200ms' } as CSSProperties}>
            <span className="pf-xp__metric-no">Metric / 03</span>
            <span className="pf-xp__metric-value">
              <AnimatedNumber value={294} suffix="K+" />
            </span>
            <span className="pf-xp__metric-label">Followers on clipping pages I operated</span>
            <MetricGraphic kind="followers" />
          </div>
        </div>

        <ClippingTimeline />
        <AnalyticsShowcase />
      </article>
    </section>
  );
}
