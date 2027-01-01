'use client';

import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { ReelayVisual } from './ProjectVisuals';

const REELAY_LIVE_URL = 'https://reelay-r1eg.onrender.com/login';
const REELAY_CODE_URL = 'https://github.com/jharakhi368-cpu/tiktok-to-insta-automation';

/** The case study runs in order: problem, product, flow, decisions, status. */
const REELAY_CASE = [
  {
    no: '01',
    title: 'Problem',
    text: ['Clips, covers, captions and posting times live in different places. Things get lost, repeated or delayed.'],
  },
  {
    no: '02',
    title: 'What I built',
    text: [
      'Reelay is a console for that relay. Paste a TikTok link or upload a clip, pick a cover, write a caption and set a publishing time. Reelay publishes it to Instagram as a Reel, either on its own or after a manual confirmation.',
    ],
  },
  {
    no: '03',
    title: 'How it works',
    text: [
      'A status bar shows scheduled, posted and inbox counts, a running clock and the scheduler light. Queue rows show the publishing time, caption, duration, auto-post status and countdown, with Post, Unschedule and Edit controls. Queue, Posted, Calendar and Instagram tabs hold the schedule and the record.',
    ],
  },
  {
    no: '04',
    title: 'Technical decisions',
    text: [
      'Reelay is a Next.js app with Postgres. A scheduler running on the server handles scheduled publishing times, and publishing goes through the Instagram Graph API.',
      'When no Instagram account is linked, the post is recorded as simulated in the UI and the log. A simulated post is not a live Instagram publication.',
    ],
  },
  {
    no: '05',
    title: 'Current status',
    text: ['Live, with email sign-in. Access uses a six-digit one-time code that expires in ten minutes and can only be used once.'],
  },
];

const REELAY_FACTS = [
  { dt: 'Live', dd: 'reelay-r1eg.onrender.com' },
  { dt: 'Host', dd: 'Render' },
  { dt: 'Source', dd: 'Public on GitHub' },
  { dt: 'Sign-in', dd: 'Email one-time code' },
  { dt: 'Scheduler', dd: 'Server-side · 15s tick' },
];

export default function ProjectShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const liquid = useRef({ current: 0, target: 0, raf: 0, running: false });

  useEffect(() => {
    const state = liquid.current;
    return () => {
      if (state.raf) window.cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.running = false;
    };
  }, []);

  // The liquid filter only runs while the pointer rests on the Reelay plate.
  // It eases a displacement map from 0 to a small value and back to rest.
  const runLiquid = () => {
    const state = liquid.current;
    if (state.running) return;
    state.running = true;

    const tick = () => {
      state.current += (state.target - state.current) * 0.09;
      const settled = Math.abs(state.target - state.current) < 0.004;
      if (settled) state.current = state.target;

      displacementRef.current?.setAttribute('scale', (state.current * 14).toFixed(2));
      turbulenceRef.current?.setAttribute(
        'baseFrequency',
        `${(0.006 + state.current * 0.006).toFixed(4)} ${(0.011 + state.current * 0.004).toFixed(4)}`,
      );

      if (settled) {
        state.running = false;
        state.raf = 0;
        if (state.target === 0) stageRef.current?.classList.remove('is-liquid');
        return;
      }
      state.raf = window.requestAnimationFrame(tick);
    };

    state.raf = window.requestAnimationFrame(tick);
  };

  const handleEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stageRef.current?.classList.add('is-liquid');
    liquid.current.target = 1;
    runLiquid();
  };

  const handleLeave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--mx', '0px');
    event.currentTarget.style.setProperty('--my', '0px');
    liquid.current.target = 0;
    runLiquid();
  };

  // A small pointer-driven drift gives each layered plate depth without
  // moving text or changing layout. Touch and reduced-motion users get the
  // static composition.
  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    stage.style.setProperty('--mx', `${(x * 8).toFixed(2)}px`);
    stage.style.setProperty('--my', `${(y * 6).toFixed(2)}px`);
  };

  return (
    <div className="pf-projects">
      <svg className="pf-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="pf-liquid" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.006 0.011"
              numOctaves={1}
              seed={4}
              result="pf-noise"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="pf-noise"
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <article id="reelay" className="pf-featured" aria-labelledby="pf-reelay-title">
        <div className="pf-featured__top" data-reveal="fade">
          <span className="pf-featured__flag">01 / Featured project</span>
          <span className="pf-featured__name">Reelay</span>
          <dl className="pf-project__meta">
            <div>
              <dt>Category</dt>
              <dd>TikTok → Instagram Reels</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Live</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>Personal product</dd>
            </div>
          </dl>
        </div>

        <div
          ref={stageRef}
          className="pf-stage pf-featured__stage pf-featured__stage--live pf-project--reelay"
          onPointerMove={handleMove}
          onPointerEnter={handleEnter}
          onPointerLeave={handleLeave}
        >
          <h3 className="pf-stage__title" id="pf-reelay-title" aria-label="Reelay" data-reveal="lines">
            <span className="pf-t-line pf-t-line--single" aria-hidden="true">
              <span className="pf-t-word">REELAY</span>
            </span>
          </h3>
          <div className="pf-featured__visual" data-reveal="mask">
            <ReelayVisual />
          </div>
        </div>

        <div className="pf-gallery-links" data-reveal="fade">
          <a
            className="pf-live-link pf-live-link--primary"
            href={REELAY_LIVE_URL}
            data-magnetic
            target="_blank"
            rel="noopener noreferrer"
          >
            Open live Reelay <span aria-hidden="true">↗</span>
          </a>
          <a className="pf-live-link" href={REELAY_CODE_URL} target="_blank" rel="noopener noreferrer">
            View source on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="pf-featured__study">
          <div className="pf-featured__intro" data-reveal="fade">
            <span className="pf-mono">Case study / Reelay</span>
            <p className="pf-featured__statement">A live TikTok-to-Instagram relay console.</p>
          </div>

          <ol className="pf-case" aria-label="Reelay case study">
            {REELAY_CASE.map((block, index) => (
              <li
                key={block.no}
                className="pf-case__step"
                data-reveal="rise"
                style={{ '--i': index } as CSSProperties}
              >
                <div className="pf-case__head">
                  <span className="pf-mono pf-case__no">{block.no}</span>
                  <h4 className="pf-case__title">{block.title}</h4>
                </div>
                <div className="pf-case__body">
                  {block.text.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {block.no === '04' && (
                    <dl className="pf-case__facts">
                      {REELAY_FACTS.map((fact) => (
                        <div key={fact.dt}>
                          <dt className="pf-mono">{fact.dt}</dt>
                          <dd className="pf-mono">{fact.dd}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <p className="pf-case__note pf-mono">Updated 30 Dec 2026</p>
        </div>

        <div className="pf-project__end" aria-hidden="true">
          <span>End — Reelay</span>
          <i />
          <span>Next — Say hello</span>
        </div>
      </article>
    </div>
  );
}
