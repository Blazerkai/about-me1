import { useLayoutEffect, useRef } from 'react';
import { DESKTOP, env } from '../lib/device';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { EASE } from '../lib/motion';
import { SCENES } from '../lib/world';
import type { IntroMode } from './Intro';
import './Frame.css';

const COLUMNS = 6;
const pad3 = (n: number) => String(Math.round(Math.abs(n))).padStart(3, '0');

/**
 * The architecture the film is shot inside (desktop only):
 * - a faint column grid on the content container, drawn in when the opening hands over;
 * - a scroll ruler on the right edge with a mark at the start of every scene;
 * - a readout of how far through the page you are.
 * Writes straight to the DOM from ScrollTrigger; never touches React state.
 */
export default function Frame({ intro }: { intro: IntroMode | null }) {
  const root = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const r = ruler.current;
    if (!el || !r) return;
    let height = r.offsetHeight;
    let lastPct = '';

    const placeMarks = () => {
      height = r.offsetHeight;
      const max = ScrollTrigger.maxScroll(window) || 1;
      SCENES.forEach((sc) => {
        const target = document.getElementById(sc.id === 'hero' ? 'top' : sc.id);
        const mark = r.querySelector<HTMLElement>(`[data-scene="${sc.id}"]`);
        if (!target || !mark) return;
        const top = target.getBoundingClientRect().top + window.scrollY;
        mark.style.transform = `translateY(${Math.min(top / max, 1) * height}px)`;
      });
    };

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (head.current) head.current.style.transform = `translateY(${self.progress * height}px)`;
        const p = `${pad3(self.progress * 100)}%`;
        if (p !== lastPct && pct.current) pct.current.textContent = lastPct = p;
      },
    });
    ScrollTrigger.addEventListener('refresh', placeMarks);
    placeMarks();
    return () => {
      st.kill();
      ScrollTrigger.removeEventListener('refresh', placeMarks);
    };
  }, []);

  // Draw the architecture in once the opening has handed over.
  useLayoutEffect(() => {
    const el = root.current;
    const r = ruler.current;
    if (!el || !r || !intro) return;
    el.classList.add('is-on');
    r.classList.add('is-on');
    if (env.reducedMotion || !window.matchMedia(DESKTOP).matches) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: intro === 'cinematic' ? 0.2 : 0.5 })
        .from(el.querySelectorAll('.frame-col'), { scaleY: 0, duration: 1.6, ease: EASE.inOut, stagger: { each: 0.07, from: 'center' } }, 0)
        .from(r, { opacity: 0, x: 12, duration: 1, ease: EASE.out }, 0.6)
        .from(r.querySelectorAll('.frame-mark'), { scaleX: 0, duration: 0.6, ease: EASE.out, stagger: 0.05 }, 0.9);
    });
    return () => ctx.revert();
  }, [intro]);

  return (
    <>
      {/* Two separate layers: the grid sits behind the content, the ruler above it. */}
      <div ref={root} className="frame" aria-hidden="true">
        <div className="frame-grid">
          {Array.from({ length: COLUMNS }, (_, i) => (
            <span key={i} className="frame-col" />
          ))}
        </div>
      </div>
      <div ref={ruler} className="frame-ruler" aria-hidden="true">
        <span className="frame-ticks" />
        {SCENES.map((sc) => (
          <span key={sc.id} className="frame-mark" data-scene={sc.id} />
        ))}
        <span ref={head} className="frame-head">
          <span className="frame-read mono">
            <span ref={pct}>000%</span>
          </span>
        </span>
      </div>
    </>
  );
}
