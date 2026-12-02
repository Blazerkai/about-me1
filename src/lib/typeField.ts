import { env } from './device';
import { gsap, ScrollTrigger, SplitText } from './gsap';
import { EASE } from './motion';

/** Fine pointers without reduced motion. The intro reads this to match its copy's split. */
export const cursorFieldEnabled = env.finePointer && !env.reducedMotion;

const FIELD = {
  /** Influence radius around the pointer, in px. */
  radius: 260,
  /** Maximum lift of a character right under the pointer, in px. */
  lift: 16,
  /** Extra vertical stretch at the centre of the field. */
  stretch: 0.1,
  duration: 0.9,
};

/**
 * Display type that notices the cursor: characters near the pointer lift and
 * stretch a little, as if the pointer were a soft light pulling on them.
 * Transform-only; positions are measured once (and on refresh), never per frame.
 * Returns a cleanup that restores the original text.
 */
export function attachCursorField(lines: HTMLElement[], isActive: () => boolean = () => true) {
  if (!cursorFieldEnabled || lines.length === 0) return () => {};

  const split = SplitText.create(lines, { type: 'chars', aria: 'none' });
  const chars = split.chars as HTMLElement[];
  gsap.set(chars, { transformOrigin: '50% 100%' });
  const nodes = chars.map((el) => ({
    x: 0,
    y: 0,
    lift: gsap.quickTo(el, 'y', { duration: FIELD.duration, ease: EASE.follow }),
    grow: gsap.quickTo(el, 'scaleY', { duration: FIELD.duration, ease: EASE.follow }),
  }));

  // Page coordinates, so scrolling inside the hero needs no re-measure.
  const measure = () => {
    chars.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      nodes[i].x = r.left + r.width / 2 + window.scrollX;
      nodes[i].y = r.top + r.height * 0.55 + window.scrollY;
    });
  };
  measure();

  let px = -1e5;
  let py = -1e5;
  let queued = false;
  let resting = true;

  const apply = () => {
    queued = false;
    if (!isActive()) {
      if (!resting) {
        nodes.forEach((n) => {
          n.lift(0);
          n.grow(1);
        });
      }
      resting = true;
      return;
    }
    resting = false;
    for (const n of nodes) {
      const d = Math.hypot(px - n.x, py - n.y);
      const t = Math.max(0, 1 - d / FIELD.radius);
      const k = t * t * (3 - 2 * t);
      n.lift(-k * FIELD.lift);
      n.grow(1 + k * FIELD.stretch);
    }
  };
  const move = (e: PointerEvent) => {
    px = e.clientX + window.scrollX;
    py = e.clientY + window.scrollY;
    if (!queued) {
      queued = true;
      requestAnimationFrame(apply);
    }
  };
  const leave = () => {
    px = py = -1e5;
    apply();
  };

  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  ScrollTrigger.addEventListener('refresh', measure);

  return () => {
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
    ScrollTrigger.removeEventListener('refresh', measure);
    gsap.killTweensOf(chars);
    split.revert();
  };
}
