import { useLayoutEffect, type RefObject } from 'react';
import { DESKTOP, MOTION_OK } from './device';
import { gsap, SplitText } from './gsap';
import { EASE, REVEAL } from './motion';

/**
 * Kinetic typography, declared in markup.
 *
 * Put `data-kinetic="<kind>"` on an element inside a section that calls
 * `useKinetic(ref)`, and it animates when it scrolls into view:
 *
 *   chars    masked characters rise with a slight tilt while the tracking
 *            closes in (section headings)
 *   lines    masked lines slide up through their containers (paragraphs)
 *   words    words brighten from dim to full as you read down (scrubbed)
 *   approach the element arrives from depth: small and far to full size (scrubbed)
 *   recede   the element starts oversized and pulls back to normal (scrubbed)
 *   annot    a technical slate: its rule draws and its text decodes (once)
 *
 * Optional `data-speed="0.15"` adds scroll parallax on desktop: positive values
 * drift up faster than the page, negative values lag behind.
 *
 * Everything is skipped under prefers-reduced-motion; text stays in the DOM
 * unsplit for screen readers (SplitText `aria: 'auto'` labels the parent).
 */
export function useKinetic(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const splits: SplitText[] = [];
        const slates: HTMLElement[] = [];
        root.querySelectorAll<HTMLElement>('[data-kinetic]').forEach((el) => {
          const kind = el.dataset.kinetic;
          if (kind === 'chars') splits.push(revealChars(el));
          else if (kind === 'lines') splits.push(revealLines(el));
          else if (kind === 'words') splits.push(brightenWords(el));
          else if (kind === 'approach') approach(el);
          else if (kind === 'recede') recede(el);
          else if (kind === 'annot') {
            slate(el);
            slates.push(el);
          }
        });
        return () => {
          splits.forEach((s) => s.revert());
          // A decode interrupted mid-way must not leave scrambled text behind.
          slates.forEach((el) =>
            el.querySelectorAll<HTMLElement>('[data-text]').forEach((t) => {
              t.textContent = t.dataset.text ?? t.textContent;
            }),
          );
        };
      });
      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        root.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
          const speed = Number(el.dataset.speed) || 0;
          gsap.fromTo(
            el,
            { yPercent: speed * 60 },
            { yPercent: -speed * 60, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        });
      });
    }, root);
    return () => ctx.revert();
  }, [ref]);
}

export function revealChars(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words,chars', mask: 'chars', aria: 'auto' });
  const tracking = getComputedStyle(el).letterSpacing;
  gsap
    .timeline({ scrollTrigger: { trigger: el, start: REVEAL.start, toggleActions: 'play none none reverse' } })
    .from(split.chars, {
      yPercent: 118,
      rotate: 5,
      duration: REVEAL.charDuration,
      ease: EASE.out,
      stagger: REVEAL.charStagger,
    })
    // Tracking closes in as the characters land: the word "focuses".
    .fromTo(el, { letterSpacing: '0.06em' }, { letterSpacing: tracking, duration: REVEAL.charDuration * 1.2, ease: EASE.out, clearProps: 'letterSpacing' }, 0);
  return split;
}

export function revealLines(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'lines', mask: 'lines', aria: 'auto' });
  gsap.from(split.lines, {
    yPercent: 105,
    duration: REVEAL.lineDuration,
    ease: EASE.out,
    stagger: REVEAL.lineStagger,
    scrollTrigger: { trigger: el, start: REVEAL.start, toggleActions: 'play none none reverse' },
  });
  return split;
}

export function brightenWords(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words', aria: 'auto' });
  gsap.fromTo(
    split.words,
    { opacity: 0.22 },
    { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } },
  );
  return split;
}

/** Arrives from depth, as if the camera is moving toward it. */
export function approach(el: HTMLElement) {
  gsap.fromTo(
    el,
    { scale: 0.72, opacity: 0, transformOrigin: '0% 50%' },
    { scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 45%', scrub: 0.6 } },
  );
}

/** Starts oversized and pulls back into place: the camera retreating for a closing shot. */
export function recede(el: HTMLElement) {
  gsap.fromTo(
    el,
    { scale: 1.55, transformOrigin: '0% 100%' },
    { scale: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.6 } },
  );
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_+';

/**
 * Decodes text in place: characters resolve left to right out of random glyphs.
 * Meant for short monospace labels, where glyph swaps cannot change the width.
 */
export function scramble(el: HTMLElement, duration = 0.8) {
  const final = (el.dataset.text ??= el.textContent ?? '');
  const state = { p: 0 };
  return gsap.to(state, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate: () => {
      const n = Math.floor(final.length * state.p);
      let out = final.slice(0, n);
      for (let i = n; i < final.length; i++) out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = final;
    },
  });
}

/** Section slate: the rule draws across, then each fact decodes in turn. */
export function slate(el: HTMLElement) {
  const rule = el.querySelector('.annot-rule');
  const texts = Array.from(el.querySelectorAll<HTMLElement>('.annot-index, .annot-text'));
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  tl.from(el, { opacity: 0, duration: 0.4 }, 0);
  if (rule) tl.from(rule, { scaleX: 0, duration: 0.9, ease: EASE.inOut }, 0);
  texts.forEach((t, i) => tl.add(scramble(t, 0.5 + t.textContent!.length * 0.025), 0.1 + i * 0.12));
}
