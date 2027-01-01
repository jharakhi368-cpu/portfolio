'use client';

import { memo, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import ProjectShowcaseBase from './ProjectShowcase';
import ExperienceBase from './Experience';
import RippleFieldBase from './RippleField';
import RelayFieldBase from './RelayField';
import CustomCursorBase from './CustomCursor';

// These children take no props. Memo keeps them out of header/menu re-renders,
// so opening and closing the index does not re-render the heavy visuals.
const ProjectShowcase = memo(ProjectShowcaseBase);
const Experience = memo(ExperienceBase);
const RippleField = memo(RippleFieldBase);
const RelayField = memo(RelayFieldBase);
const CustomCursor = memo(CustomCursorBase);

const EMAIL = 'avinashactuallyexists@gmail.com';

const SECTIONS = [
  { id: 'hero', no: '01', label: 'Intro' },
  { id: 'about', no: '02', label: 'About' },
  { id: 'building', no: '03', label: 'Thinking' },
  { id: 'work', no: '04', label: 'Reelay' },
  { id: 'experience', no: '05', label: 'Experience' },
  { id: 'contact', no: '06', label: 'Contact' },
];

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

/** Edit this list to update the "What I'm thinking about lately" section. */
const THINKING = [
  {
    no: '01',
    title: 'Building digital products',
    tag: 'Product',
    note: 'Taking a small tool from first idea to something people sign into and use.',
  },
  {
    no: '02',
    title: 'How content distribution grows',
    tag: 'Distribution',
    note: 'How clips, pages and accounts find an audience, and what keeps them growing.',
  },
  {
    no: '03',
    title: 'Practical uses of AI',
    tag: 'AI',
    note: 'Where AI APIs save real time inside a workflow, and where they do not.',
  },
  {
    no: '04',
    title: 'How digital businesses earn',
    tag: 'Business',
    note: 'Pricing, payouts and the economics that keep a small digital business running.',
  },
];

/** Character-level masked headline. Screen readers get the label on the parent. */
function Chars({
  text,
  base = 0,
  accentFrom,
}: {
  text: string;
  base?: number;
  accentFrom?: number;
}) {
  return (
    <>
      {Array.from(text).map((char, index) => {
        const accent = char === '.' || (accentFrom !== undefined && index >= accentFrom);
        return (
          <i
            key={`${char}-${index}`}
            className={`pf-ch${accent ? ' pf-ch--accent' : ''}`}
            style={{ '--ch-delay': `${base + index * 26}ms` } as CSSProperties}
            aria-hidden="true"
          >
            {char === ' ' ? '\u00A0' : char}
          </i>
        );
      })}
    </>
  );
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [curtainMounted, setCurtainMounted] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [year, setYear] = useState(2027);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTimerRef = useRef<number | null>(null);
  const activeLockRef = useRef(false);
  const activeLockMinRef = useRef(0);
  const activeLockTimerRef = useRef<number | null>(null);

  // Scope smooth scrolling and the portfolio palette to this page only.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('pf-html');
    setYear(Math.max(2027, new Date().getFullYear()));
    return () => root.classList.remove('pf-html', 'pf-menu-open');
  }, []);

  // Opening curtain. Shown once per browser session; skippable; instant under reduced motion.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setCurtainMounted(false);
      return;
    }
    if (typeof window !== 'undefined' && window.sessionStorage.getItem('pf-intro-seen') === '1') {
      setCurtainMounted(false);
      return;
    }

    const cleanupTimer = window.setTimeout(() => {
      setCurtainMounted(false);
      try {
        window.sessionStorage.setItem('pf-intro-seen', '1');
      } catch {
        /* ignore */
      }
    }, 1320);
    return () => window.clearTimeout(cleanupTimer);
  }, []);

  const skipIntro = () => {
    setCurtainMounted(false);
    try {
      window.sessionStorage.setItem('pf-intro-seen', '1');
    } catch {
      /* ignore */
    }
  };

  // Header gains a solid ground after the hero; track scroll progress for the top bar.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      // Keep a clicked nav target active while its smooth scroll runs.
      if (activeLockRef.current) {
        releaseActiveLockIn(Math.max(160, activeLockMinRef.current - performance.now()));
      }
      const hero = document.getElementById('hero');
      if (hero) {
        const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.9)));
        hero.style.setProperty('--hp', p.toFixed(3));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section for the nav underline and the section progress rail.
  useEffect(() => {
    const targets = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (targets.length === 0 || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !activeLockRef.current) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  // Index menu: scroll lock while the overlay is mounted. The page keeps its
  // scrollbar, so its width does not change when the menu closes. The overlay
  // has overscroll-behavior: contain, so wheel and touch inside it stay put;
  // events outside it and page-scroll keys are blocked here.
  useEffect(() => {
    if (!menuMounted) return;
    const root = document.documentElement;
    root.classList.add('pf-menu-open');

    const insideMenu = (target: EventTarget | null) =>
      target instanceof Element && target.closest('.pf-index') !== null;
    const onWheel = (event: WheelEvent) => {
      if (!insideMenu(event.target)) event.preventDefault();
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!insideMenu(event.target)) event.preventDefault();
    };
    const scrollKeys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);
    const onKeyDown = (event: KeyboardEvent) => {
      if (insideMenu(event.target)) return;
      if (scrollKeys.has(event.key)) event.preventDefault();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      root.classList.remove('pf-menu-open');
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuMounted]);

  const releaseActiveLockIn = (ms: number) => {
    if (activeLockTimerRef.current !== null) window.clearTimeout(activeLockTimerRef.current);
    activeLockTimerRef.current = window.setTimeout(() => {
      activeLockRef.current = false;
      activeLockTimerRef.current = null;
    }, ms);
  };

  // Set the active section at once on a nav click and ignore observer updates
  // until the smooth scroll settles, so no middle section lights up.
  const lockActive = (id: string, minMs = 180) => {
    activeLockRef.current = true;
    activeLockMinRef.current = performance.now() + minMs;
    setActiveSection(id);
    releaseActiveLockIn(minMs);
  };

  const clearMenuTimer = () => {
    if (menuTimerRef.current !== null) {
      window.clearTimeout(menuTimerRef.current);
      menuTimerRef.current = null;
    }
  };

  const closeMenu = () => {
    clearMenuTimer();
    setMenuOpen(false);
    menuTimerRef.current = window.setTimeout(() => {
      setMenuMounted(false);
      menuTimerRef.current = null;
    }, 620);
  };

  const openMenu = () => {
    clearMenuTimer();
    setMenuMounted(true);
    menuTimerRef.current = window.setTimeout(() => {
      setMenuOpen(true);
      menuTimerRef.current = null;
    }, 24);
  };

  useEffect(
    () => () => {
      clearMenuTimer();
      if (activeLockTimerRef.current !== null) window.clearTimeout(activeLockTimerRef.current);
    },
    [],
  );

  // Index menu: Escape, focus entry, Tab loop and arrow keys between items.
  useEffect(() => {
    if (!menuOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const menu = menuRef.current;
    const firstLink = menu?.querySelector<HTMLElement>('.pf-index__nav a[href]');
    const focusTimer = window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 120);

    const items = (): HTMLElement[] => {
      const list: HTMLElement[] = [];
      if (menuButtonRef.current) list.push(menuButtonRef.current);
      menu?.querySelectorAll<HTMLElement>('a[href], button').forEach((el) => list.push(el));
      return list;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      const loop = items();
      if (loop.length === 0) return;
      const activeIndex = loop.indexOf(document.activeElement as HTMLElement);

      if (event.key === 'Tab') {
        const first = loop[0];
        const last = loop[loop.length - 1];
        if (event.shiftKey && (activeIndex === 0 || activeIndex === -1)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (activeIndex === loop.length - 1 || activeIndex === -1)) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const dir = event.key === 'ArrowDown' ? 1 : -1;
        const next = loop[(activeIndex + dir + loop.length) % loop.length] ?? loop[0];
        next.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [menuOpen]);

  // Reveal elements once as they enter the viewport. One observer handles
  // every reveal on the page. If setup fails in any way, show everything.
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const showAll = () => elements.forEach((element) => element.classList.add('is-inview'));
    // Tell the head watchdog that motion setup has completed.
    (window as unknown as { __pfReady?: boolean }).__pfReady = true;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    let observer: IntersectionObserver;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          });
        },
        // Threshold 0 lets the clipped mask elements start their wipe as soon as
        // their visible sliver enters the viewport.
        { rootMargin: '0px 0px -6% 0px', threshold: 0 },
      );
      elements.forEach((element) => observer.observe(element));
    } catch {
      showAll();
      return;
    }
    return () => observer.disconnect();
  }, []);

  // Magnetic pull on selected buttons, desktop pointers only.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const buttons = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
    if (buttons.length === 0) return;

    const handlers = buttons.map((btn) => {
      const onMove = (event: PointerEvent) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const radius = 90;
        if (dist > radius) {
          btn.style.transform = '';
          return;
        }
        const pull = (1 - dist / radius) * 8;
        btn.style.transform = `translate3d(${(dx / dist || 0) * pull}px, ${(dy / dist || 0) * pull}px, 0)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      return { btn, onMove, onLeave };
    });

    return () => {
      handlers.forEach(({ btn, onMove, onLeave }) => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
        btn.style.transform = '';
      });
    };
  }, []);

  // Subtle hero depth driven by the pointer on desktop.
  // The title tilts a little, the crop marks move the other way, and each
  // letter lifts as the pointer passes near it.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const hero = document.getElementById('hero');
    if (!hero) return;
    const chars = Array.from(hero.querySelectorAll<HTMLElement>('.pf-ch'));
    let frame = 0;
    let mouseX = 0;
    let mouseY = 0;

    const apply = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      const x = (mouseX - rect.left) / rect.width - 0.5;
      const y = (mouseY - rect.top) / rect.height - 0.5;
      hero.style.setProperty('--hx', `${(x * 14).toFixed(2)}px`);
      hero.style.setProperty('--hy', `${(y * 10).toFixed(2)}px`);
      hero.style.setProperty('--hxi', `${(x * -8).toFixed(2)}px`);
      hero.style.setProperty('--hyi', `${(y * -6).toFixed(2)}px`);
      hero.style.setProperty('--hry', `${(x * 4.2).toFixed(2)}deg`);
      hero.style.setProperty('--hrx', `${(y * -2.8).toFixed(2)}deg`);

      for (const ch of chars) {
        const cr = ch.getBoundingClientRect();
        const dist = Math.hypot(mouseX - (cr.left + cr.width / 2), mouseY - (cr.top + cr.height / 2));
        const lift = Math.max(0, 1 - dist / 190);
        ch.style.setProperty('--lift', `${(lift * -9).toFixed(1)}px`);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      hero.style.setProperty('--hx', '0px');
      hero.style.setProperty('--hy', '0px');
      hero.style.setProperty('--hxi', '0px');
      hero.style.setProperty('--hyi', '0px');
      hero.style.setProperty('--hry', '0deg');
      hero.style.setProperty('--hrx', '0deg');
      chars.forEach((ch) => ch.style.setProperty('--lift', '0px'));
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      ['--hx', '--hy', '--hxi', '--hyi', '--hrx', '--hry'].forEach((name) => hero.style.removeProperty(name));
      chars.forEach((ch) => ch.style.removeProperty('--lift'));
    };
  }, []);

  // Small scroll-linked parallax. One rAF pass, desktop pointers only.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

    const layers = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    if (layers.length === 0) return;

    let frame = 0;
    let active = true;

    const update = () => {
      frame = 0;
      if (!active) return;
      const viewport = window.innerHeight;

      layers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewport + 120) return;

        const speed = Number.parseFloat(layer.dataset.parallax ?? '0');
        const center = rect.top + rect.height / 2 - viewport / 2;
        const shift = Math.max(-90, Math.min(90, center * speed * -0.35));
        layer.style.setProperty('--py', `${shift.toFixed(1)}px`);
      });
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      active = false;
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      layers.forEach((layer) => layer.style.removeProperty('--py'));
    };
  }, []);

  const handleBrandClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!menuOpen) return;
    event.preventDefault();
    lockActive('hero');
    closeMenu();
    window.setTimeout(() => {
      document.getElementById('top')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', '#top');
    }, 400);
  };

  const handleIndexNav = (event: ReactMouseEvent<HTMLAnchorElement>, targetId: string) => {
    event.preventDefault();
    lockActive(targetId, 700);
    closeMenu();
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', targetId === 'hero' ? '#top' : `#${targetId}`);
    }, 400);
  };

  return (
    <div className="pf" id="top">
      <a className="pf-skip" href="#main">
        Skip to content
      </a>

      {curtainMounted && (
        <div className="pf-curtain" role="dialog" aria-label="Loading portfolio">
          <button type="button" className="pf-curtain__skip pf-mono" onClick={skipIntro}>
            Skip
          </button>
          <div className="pf-curtain__inner">
            <span className="pf-mono pf-curtain__eyebrow">Avinash — Portfolio 2027</span>
            <span className="pf-curtain__mark" aria-hidden="true">
              AV<i>.</i>
            </span>
            <span className="pf-curtain__track" aria-hidden="true">
              <i />
            </span>
            <span className="pf-mono pf-curtain__sub">AVINASH / INDEPENDENT BUILDER</span>
          </div>
        </div>
      )}

      <div className="pf-grain" aria-hidden="true" />
      <RelayField />
      <div className="pf-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${scrollProgress})` }} />
      </div>
      <CustomCursor />

      <header className={`pf-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`}>
        <a className="pf-brand" href="#top" aria-label="Avinash — back to top" onClick={handleBrandClick}>
          <span className="pf-brand__mark" aria-hidden="true">
            AV
          </span>
          <span className="pf-brand__name">AVINASH</span>
          <span className="pf-brand__dot" aria-hidden="true">
            .
          </span>
        </a>

        <nav className="pf-nav" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? 'is-active' : undefined}
              onClick={() => lockActive(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="pf-header__right">
          <a className="pf-available" href="#contact" data-magnetic onClick={() => lockActive('contact')}>
            <i aria-hidden="true" />
            Say hello
            <span aria-hidden="true">↗</span>
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className={`pf-menu-btn${menuOpen ? ' is-open' : ''}`}
            aria-expanded={menuOpen}
            aria-controls="pf-index-menu"
            aria-label={menuOpen ? 'Close index' : 'Open index'}
            data-magnetic
            onClick={() => (menuOpen ? closeMenu() : openMenu())}
          >
            <span>{menuOpen ? 'Close' : 'Index'}</span>
            <i aria-hidden="true">
              <b />
              <b />
            </i>
          </button>
        </div>
      </header>

      {menuMounted && (
        <div
          className={`pf-index${menuOpen ? ' is-open' : ''}`}
          id="pf-index-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site index"
        >
          <div className="pf-index__inner">
            <div className="pf-index__head pf-mono">
              <span>Index / 2027</span>
              <span>Six sections</span>
            </div>
            <nav className="pf-index__nav" aria-label="Site index">
              {SECTIONS.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={activeSection === section.id ? 'is-active' : undefined}
                  aria-current={activeSection === section.id ? 'location' : undefined}
                  style={{ '--i': index } as CSSProperties}
                  onClick={(event) => handleIndexNav(event, section.id)}
                >
                  <span className="pf-index__no pf-mono">{section.no}</span>
                  <span className="pf-index__label">{section.label}</span>
                  <span className="pf-index__mark pf-mono" aria-hidden="true">
                    {activeSection === section.id ? 'Now' : ''}
                  </span>
                </a>
              ))}
            </nav>
            <div className="pf-index__foot pf-mono">
              <span>Avinash — Business. Technology. Things built.</span>
              <a href="#contact" onClick={(event) => handleIndexNav(event, 'contact')}>
                Say hello <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <nav className="pf-rail" aria-label="Section progress">
        <ol>
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={activeSection === section.id ? 'is-active' : undefined}
                aria-current={activeSection === section.id ? 'location' : undefined}
                aria-label={`${section.no} — ${section.label}`}
                data-no={section.no}
                onClick={() => lockActive(section.id)}
              >
                <i aria-hidden="true" />
                <b className="pf-mono">
                  {section.no} — {section.label}
                </b>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <main id="main">
        <section className="pf-hero" id="hero" aria-labelledby="pf-hero-title">
          <RippleField />
          <div className="pf-hero__ambient" aria-hidden="true" />
          <span className="pf-hero__crop pf-hero__crop--tl" aria-hidden="true" />
          <span className="pf-hero__crop pf-hero__crop--tr" aria-hidden="true" />
          <span className="pf-hero__crop pf-hero__crop--bl" aria-hidden="true" />
          <span className="pf-hero__crop pf-hero__crop--br" aria-hidden="true" />

          <div className="pf-hero__frame">
            <div className="pf-hero__issue">
              <p className="pf-mono pf-hero__fade" style={{ '--delay': '1000ms' } as CSSProperties}>
                Portfolio — Vol. 01
                <br />
                Independent entrepreneur &amp; digital builder
              </p>
            </div>

            <div className="pf-hero__body">
              <h1
                className="pf-hero__title"
                id="pf-hero-title"
                aria-label="Business. Technology. Things built."
              >
                <span className="pf-hero__line pf-hero__line--1" aria-hidden="true">
                  <span className="pf-hero__line-in">
                    <Chars text="BUSINESS." base={640} />
                  </span>
                </span>
                <span className="pf-hero__line pf-hero__line--2" aria-hidden="true">
                  <span className="pf-hero__line-in">
                    <Chars text="TECHNOLOGY." base={760} />
                  </span>
                </span>
                <span className="pf-hero__line pf-hero__line--3" aria-hidden="true">
                  <span className="pf-hero__line-in">
                    <Chars text="THINGS BUILT." base={880} accentFrom={7} />
                  </span>
                </span>
              </h1>

              <div className="pf-hero__aside">
                <span className="pf-hero__rule" aria-hidden="true" />
                <p className="pf-hero__desc pf-hero__fade" style={{ '--delay': '1060ms' } as CSSProperties}>
                  <strong>I&rsquo;m Avinash.</strong> I build digital products and continue to develop my clipping business
                  and digital content operations, working across the business and technical sides of each.
                </p>
              </div>
            </div>

            <div className="pf-hero__foot">
              <span className="pf-mono pf-hero__fade" style={{ '--delay': '1100ms' } as CSSProperties}>
                Scroll to explore
              </span>

              <a
                className="pf-scroll pf-hero__fade"
                style={{ '--delay': '1120ms' } as CSSProperties}
                href="#about"
                aria-label="Scroll to about"
                data-magnetic
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 4v15M6.5 13.5 12 19l5.5-5.5" />
                </svg>
              </a>

              <span
                className="pf-mono pf-hero__fade pf-hero__foot-end"
                style={{ '--delay': '900ms' } as CSSProperties}
              >
                Business · Technology · Things built
              </span>
            </div>
          </div>
        </section>

        <section className="pf-about" id="about" aria-labelledby="pf-about-title">
          <div className="pf-about__top pf-mono" data-reveal="fade">
            <span>02 / About</span>
            <span>Where business thinking meets technology</span>
          </div>

          <div className="pf-about__grid">
            <div className="pf-about__headline">
              <h2 id="pf-about-title" data-reveal="lines">
                <span className="pf-t-line">
                  <span className="pf-t-word">BUILT TO</span>
                </span>
                <span className="pf-t-line">
                  <span className="pf-t-word">
                    <em>be used.</em>
                  </span>
                </span>
              </h2>
              <p className="pf-about__lead" data-reveal="fade" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
                I come from digital content operations. Now I work across both business and technology.
              </p>
            </div>

            <div className="pf-about__copy">
              <p data-reveal="fade">
                <span className="pf-about__dropcap" aria-hidden="true">
                  M
                </span>y work started in content clipping: recruiting clippers, running pages, planning distribution and watching
                the money. That taught me how much of an online business is really a system of people, timing and
                distribution.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '90ms' } as CSSProperties}>
                That view now runs in two directions: building digital products and continuing to develop my clipping
                business. Reelay, my TikTok-to-Instagram Reels console, comes from a process I know by hand. I am an
                entrepreneur first, and I work across the business and technical sides of what I build.
              </p>
            </div>
          </div>

          <div className="pf-about__lower">
            <div className="pf-identity" data-reveal="mask" aria-hidden="true">
              <span className="pf-identity__mark">
                AV<i>.</i>
              </span>
              <div className="pf-identity__meta pf-mono">
                <strong>Avinash</strong>
                <span>Entrepreneur · Builder</span>
                <span className="pf-identity__note">Independent work / 2027</span>
              </div>
            </div>

          </div>

          <div className="pf-about__now" data-reveal="fade">
            <span className="pf-mono">Current focus</span>
            <p>
              Building <strong>Reelay</strong>, exploring practical automation and AI, and continuing to develop my
              clipping business.
            </p>
            <a href="#work" className="pf-text-link">
              See Reelay <span aria-hidden="true">↘</span>
            </a>
          </div>
        </section>

        <section className="pf-about" id="clipping" aria-labelledby="pf-clipping-title">
          <div className="pf-about__top pf-mono" data-reveal="fade">
            <span>Clipping / Content operations</span>
            <span>Ongoing work — 2027</span>
          </div>

          <div className="pf-about__grid">
            <div className="pf-about__headline">
              <h2 id="pf-clipping-title" data-reveal="lines">
                <span className="pf-t-line">
                  <span className="pf-t-word">CLIPPING AND</span>
                </span>
                <span className="pf-t-line">
                  <span className="pf-t-word">CONTENT</span>{' '}
                  <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
                    <em>operations.</em>
                  </span>
                </span>
              </h2>
              <p className="pf-about__lead" data-reveal="fade" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
                Ongoing work, run as a system rather than a side task.
              </p>
            </div>

            <div className="pf-about__copy">
              <p data-reveal="fade">
                <strong>GlobClips</strong> is my clipping operation and brand. I turn long-form content — podcasts,
                YouTube videos, livestreams, interviews, creator and music content — into short-form clips for
                Instagram Reels and similar platforms.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '90ms' } as CSSProperties}>
                The work is campaign-based. I find campaigns on Whop, read the payout and content rules, and pick the
                ones with real economics. I avoid generic clip-farm work.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '180ms' } as CSSProperties}>
                I have worked with two payout models: a fixed pay per reel and RPM, revenue per 1,000 eligible views.
                Total views and eligible views are not the same, and that difference matters.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '270ms' } as CSSProperties}>
                I build and run meme and music pages under their own names, bios and logos, as independent channels. I
                prefer these to fan pages.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '360ms' } as CSSProperties}>
                I have coordinated about nine experienced clippers, split across campaign sourcing, production,
                distribution, management and payout tracking.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '450ms' } as CSSProperties}>
                I prefer tools over manual editing. <strong>Reelay</strong> is the content operations tool I built for
                TikTok-to-Instagram distribution: link and file submissions, a queue, scheduling, publishing tracking,
                monitoring and alerts.
              </p>
              <p data-reveal="fade" style={{ '--reveal-delay': '540ms' } as CSSProperties}>
                The direction is from solo clipping to a structured agency and an automated media operation.
              </p>
            </div>
          </div>
        </section>

        <section className="pf-building" id="building" aria-labelledby="pf-building-title">
          <div className="pf-building__top pf-mono" data-reveal="fade">
            <span>03 / What I&rsquo;m thinking about lately</span>
            <span>Four open threads — 2027</span>
          </div>

          <div className="pf-building__head">
            <h2 id="pf-building-title" data-reveal="lines">
              <span className="pf-t-line">
                <span className="pf-t-word">WHAT I&rsquo;M</span>
              </span>
              <span className="pf-t-line">
                <span className="pf-t-word">THINKING</span>{' '}
                <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
                  ABOUT
                </span>
              </span>
              <span className="pf-t-line">
                <span className="pf-t-word">
                  <em>lately.</em>
                </span>
              </span>
            </h2>
            <aside className="pf-building__aside" data-reveal="fade" style={{ '--reveal-delay': '220ms' } as CSSProperties}>
              <span className="pf-mono">Field note / 002</span>
              <p>I write these down and test them in small builds.</p>
              <span className="pf-building__sign" aria-hidden="true">
                — AV.
              </span>
            </aside>
          </div>

          <ol className="pf-build pf-build--thinking">
            {THINKING.map((item, index) => (
              <li
                key={item.no}
                className="pf-build__item"
                data-reveal="fade"
                style={{ '--reveal-delay': `${index * 70}ms` } as CSSProperties}
              >
                <span className="pf-build__no pf-mono" aria-hidden="true">
                  {item.no}
                </span>
                <div className="pf-build__body">
                  <h3>{item.title}</h3>
                  <p className="pf-build__note">{item.note}</p>
                </div>
                <span className="pf-build__tag pf-mono">{item.tag}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="pf-work" id="work" aria-labelledby="pf-work-title">
          <div className="pf-work__head">
            <div className="pf-work__meta pf-mono" data-reveal="fade">
              <span>04 / Selected work</span>
              <span>Featured — Reelay</span>
              <span>One product on show</span>
            </div>
            <div className="pf-work__headline">
              <h2 id="pf-work-title" data-reveal="lines">
                <span className="pf-t-line">
                  <span className="pf-t-word">SELECTED</span>{' '}
                  <span className="pf-t-word" style={{ '--word-delay': '80ms' } as CSSProperties}>
                    <em>work.</em>
                  </span>
                </span>
              </h2>
              <p data-reveal="fade" style={{ '--reveal-delay': '110ms' } as CSSProperties}>
                Reelay is the product I am closest to right now.
              </p>
            </div>
          </div>

          <ProjectShowcase />
        </section>

        <Experience />

        <section className="pf-contact" id="contact" aria-labelledby="pf-contact-title">
          <span className="pf-contact__mark" aria-hidden="true" data-parallax="0.08">
            AV.
          </span>
          <div className="pf-contact__top pf-mono" data-reveal="fade">
            <span>06 / Contact</span>
          </div>

          <h2 id="pf-contact-title" className="pf-contact__title">
            <span className="pf-t-line" data-reveal="lines">
              <span className="pf-t-word">HAVE</span>
            </span>
            <span className="pf-t-line" data-reveal="lines">
              <span className="pf-t-word">SOMETHING</span>
            </span>
            <span className="pf-t-line" data-reveal="lines">
              <span className="pf-t-word">
                IN <em>mind?</em>
              </span>
            </span>
          </h2>

          <p className="pf-contact__lead" data-reveal="fade" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
            Have an interesting idea, project or opportunity? Let&rsquo;s talk.
          </p>

          <a
            className="pf-contact__link"
            href={`mailto:${EMAIL}`}
            data-reveal="fade"
            data-magnetic
            data-cursor="hover"
          >
            <span>Send me an email ↗</span>
          </a>

          <footer className="pf-footer">
            <span>© {year} Avinash</span>
            <span>Business. Technology. Things built.</span>
            <a href="#top" onClick={() => lockActive('hero')}>
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </footer>
        </section>
      </main>
    </div>
  );
}
