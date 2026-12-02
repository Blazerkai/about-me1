import { useLayoutEffect, useRef, type RefObject } from 'react';
import { env } from './device';
import { gsap, ScrollTrigger } from './gsap';
import { CURSOR } from './motion';
import { setSection, type SectionId } from './world';

/** Marks a section as "current" while it crosses the middle of the viewport. */
export function useSectionTracker(ref: RefObject<HTMLElement | null>, id: SectionId) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (self.isActive) setSection(id);
      },
    });
    return () => st.kill();
  }, [ref, id]);
}

/**
 * Magnetic hover: the element leans toward the cursor and eases back.
 * Only on fine pointers without reduced motion; a no-op everywhere else.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.35) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !env.finePointer || env.reducedMotion) return;
    // A smooth follow, never a spring: the element leans, it does not wobble.
    const xTo = gsap.quickTo(el, 'x', CURSOR.magnet);
    const yTo = gsap.quickTo(el, 'y', CURSOR.magnet);
    // Measure once on entry, at rest: reading layout on every move would force
    // a synchronous reflow per event, and measuring the moving element would
    // feed its own offset back into the pull.
    let cx = 0;
    let cy = 0;
    const enter = () => {
      const r = el.getBoundingClientRect();
      const x = Number(gsap.getProperty(el, 'x'));
      const y = Number(gsap.getProperty(el, 'y'));
      cx = r.left - x + r.width / 2;
      cy = r.top - y + r.height / 2;
    };
    const move = (e: PointerEvent) => {
      xTo((e.clientX - cx) * strength);
      yTo((e.clientY - cy) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [strength]);
  return ref;
}

/** Resolves site-relative links (like "archive/") against the GitHub Pages base path. */
export function resolveHref(href: string) {
  if (/^([a-z]+:|#|\/)/i.test(href)) return href;
  return import.meta.env.BASE_URL + href;
}
