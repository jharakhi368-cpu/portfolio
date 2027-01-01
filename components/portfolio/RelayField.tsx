'use client';

import { useEffect, useRef } from 'react';

/**
 * Relay field — the site-wide background environment.
 *
 * A sparse set of drifting nodes. The pointer acts as a relay: it draws
 * thin lines to the nodes closest to it and pulls them a little. The field
 * sits behind the page content, pauses while the opaque hero or a hidden tab
 * covers it, and is skipped on touch, small screens and reduced motion.
 */

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
};

const NODE_COUNT = 34;
const LINK_DIST = 130;
const POINTER_DIST = 250;

export default function RelayField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse), (max-width: 900px)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let paused = false;
    let heroVisible = window.scrollY < window.innerHeight * 0.85;
    let last = 0;

    const nodes: Node[] = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00024,
      vy: (Math.random() - 0.5) * 0.00018,
      depth: 0.45 + Math.random() * 0.55,
    }));

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.tx = event.clientX / width;
      pointer.ty = event.clientY / height;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = (now: number) => {
      raf = 0;
      if (paused || document.hidden) return;
      // Cap to roughly 30fps. The field moves slowly, so this is enough.
      if (now - last < 32) {
        raf = window.requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(48, now - last || 16);
      last = now;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      const px = pointer.x * width;
      const py = pointer.y * height;
      const scrollOffset = (window.scrollY * 0.05) % height;
      const points: { x: number; y: number; near: number }[] = [];

      for (const node of nodes) {
        node.x += node.vx * dt;
        node.y += node.vy * dt;
        if (node.x < -0.05) node.x += 1.1;
        if (node.x > 1.05) node.x -= 1.1;
        if (node.y < -0.05) node.y += 1.1;
        if (node.y > 1.05) node.y -= 1.1;

        // Wrap vertically with scroll so the field drifts with the page.
        let y = node.y * height - scrollOffset * node.depth;
        y = ((y % (height + 80)) + (height + 80)) % (height + 80) - 40;
        let x = node.x * width;

        // The pointer pulls nearby nodes a little, like a relay beacon.
        const dx = px - x;
        const dy = py - y;
        const dist = Math.hypot(dx, dy);
        const near = Math.max(0, 1 - dist / POINTER_DIST);
        x += dx * near * 0.06;
        y += dy * near * 0.06;

        points.push({ x, y, near });
      }

      ctx.clearRect(0, 0, width, height);

      // Node-to-node links, very faint.
      ctx.lineWidth = 1;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK_DIST) continue;
          const alpha = (1 - d / LINK_DIST) * 0.07;
          ctx.strokeStyle = `rgba(243, 240, 233, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Pointer relay links.
      if (pointer.active) {
        for (const p of points) {
          if (p.near <= 0.02) continue;
          const alpha = p.near * 0.38;
          ctx.strokeStyle = `rgba(133, 168, 198, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(133, 168, 198, 0.5)';
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nodes.
      for (const p of points) {
        if (p.near > 0.05) {
          ctx.fillStyle = `rgba(133, 168, 198, ${(0.35 + p.near * 0.5).toFixed(3)})`;
          const r = 1.4 + p.near * 1.6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(243, 240, 233, 0.22)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = window.requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (raf || paused || document.hidden) return;
      last = 0;
      raf = window.requestAnimationFrame(draw);
    };
    const stopLoop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const setPaused = () => {
      paused = heroVisible || document.hidden;
      if (paused) {
        stopLoop();
        ctx.clearRect(0, 0, width, height);
      } else {
        startLoop();
      }
    };

    const hero = document.getElementById('hero');
    let heroObserver: IntersectionObserver | null = null;
    if (hero && 'IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0]?.isIntersecting ?? false;
          setPaused();
        },
        { threshold: 0.05 },
      );
      heroObserver.observe(hero);
    }

    const onVisibility = () => setPaused();
    const onResize = () => {
      resize();
      if (!paused) {
        stopLoop();
        startLoop();
      }
    };

    resize();
    setPaused();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);

    return () => {
      stopLoop();
      heroObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pf-relay-field" aria-hidden="true" />;
}
