import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { CURSOR } from '../lib/motion';
import './Cursor.css';

/**
 * A quiet two-part cursor: a dot that tracks exactly and a ring that trails.
 * The ring stretches along the direction of travel when the pointer moves fast
 * and relaxes back to a circle as it slows, so motion has weight without lag.
 * Elements opt into richer states with data-cursor="view" and data-cursor-label.
 * Links and buttons grow the ring automatically. The native cursor comes back
 * over iframes (the Spotify player) and whenever the pointer leaves the window.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const d = dot.current!;
    const r = ring.current!;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    const b = body.current!;
    const dx = gsap.quickTo(d, 'x', { duration: CURSOR.dot, ease: 'power3.out' });
    const dy = gsap.quickTo(d, 'y', { duration: CURSOR.dot, ease: 'power3.out' });
    const rx = gsap.quickTo(r, 'x', { duration: CURSOR.ring, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: CURSOR.ring, ease: 'power3.out' });

    // Squash and stretch from the ring's own lag behind the pointer.
    let tx = 0;
    let ty = 0;
    const stretch = () => {
      const ox = Number(gsap.getProperty(r, 'x'));
      const oy = Number(gsap.getProperty(r, 'y'));
      const lx = tx - ox;
      const ly = ty - oy;
      const dist = Math.hypot(lx, ly);
      const k = Math.min(dist * dist * CURSOR.stretch, CURSOR.maxStretch);
      if (k < 0.002) {
        gsap.set(b, { scaleX: 1, scaleY: 1 });
        return;
      }
      gsap.set(b, { rotation: (Math.atan2(ly, lx) * 180) / Math.PI, scaleX: 1 + k, scaleY: 1 - k * 0.45 });
    };
    gsap.ticker.add(stretch);

    let visible = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        r.classList.add('is-visible');
        d.classList.add('is-visible');
      }
      tx = e.clientX;
      ty = e.clientY;
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };

    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.tagName === 'IFRAME') {
        hide();
        return;
      }
      const target = t?.closest<HTMLElement>('[data-cursor], a, button, [role="button"], input, textarea');
      const mode = target?.dataset.cursor ?? (target ? 'link' : '');
      r.dataset.mode = mode;
      d.dataset.mode = mode;
      if (label.current) label.current.textContent = target?.dataset.cursorLabel ?? '';
    };

    const hide = () => {
      visible = false;
      r.classList.remove('is-visible');
      d.classList.remove('is-visible');
    };
    const down = () => r.classList.add('is-down');
    const up = () => r.classList.remove('is-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      gsap.ticker.remove(stretch);
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <div ref={body} className="cursor-body" />
        <span ref={label} className="cursor-label mono" />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
