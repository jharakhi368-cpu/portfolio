'use client';

import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    document.documentElement.classList.add('pf-has-cursor');

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { ...pos };
    let raf = 0;
    let hovering = false;
    let viewing = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      const scale = viewing ? 1 : hovering ? 1.7 : 1;
      ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const isInteractive = (el: Element | null) => {
      if (!el) return false;
      return !!el.closest('a, button, [role="button"], [role="tab"], input, textarea, select, [data-cursor="hover"]');
    };
    const isView = (el: Element | null) => {
      if (!el) return false;
      return !!el.closest('[data-cursor="view"]');
    };
    const sync = (el: Element | null) => {
      viewing = isView(el);
      hovering = !viewing && isInteractive(el);
      ring.classList.toggle('is-view', viewing);
      ring.classList.toggle('is-hover', hovering);
    };

    const onOver = (e: MouseEvent) => sync(e.target as Element);
    const onOut = (e: MouseEvent) => {
      if (!isInteractive(e.relatedTarget as Element) && !isView(e.relatedTarget as Element)) {
        viewing = false;
        hovering = false;
        ring.classList.remove('is-view', 'is-hover');
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.documentElement.classList.remove('pf-has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="pf-cursor pf-cursor--ring" aria-hidden="true" />
      <div ref={dotRef} className="pf-cursor pf-cursor--dot" aria-hidden="true" />
    </>
  );
}
