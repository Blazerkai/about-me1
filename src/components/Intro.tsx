import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SceneState } from '../App';
import { profile } from '../data/profile';
import { env } from '../lib/device';
import { gsap, SplitText } from '../lib/gsap';
import { EASE, INTRO } from '../lib/motion';
import { startScroll, stopScroll } from '../lib/scroll';
import { cursorFieldEnabled } from '../lib/typeField';
import { world } from '../lib/world';
import './Intro.css';

export type IntroMode = 'cinematic' | 'quick';

const SEEN_KEY = 'amudhan:seen';

function seenBefore() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/** Holds the real hero title hidden while the intro's copy of it is on screen. */
const HOLD = 'intro-hold';

/**
 * The opening film.
 *
 * 1. A quiet Alpine Ice frame with a tiny loading card. It counts toward what
 *    has actually loaded (fonts, the page's own setup), never longer than INTRO.maxWait.
 * 2. The card dissolves and the veil lifts.
 * 3. The first name arrives character by character out of depth, its spacing
 *    closing in; the surname wipes on beside it.
 * 4. The name block travels into the exact place of the hero title (a FLIP to
 *    the measured rect), and the real title takes over on the same frame.
 *
 * Repeat visits in a session get a short curtain instead, and reduced motion
 * gets neither. Any key, wheel, touch or click fast-forwards the film.
 * Decorative only: the real content is in the DOM underneath the whole time.
 */
interface Props {
  scene: SceneState;
  /** The page below is mounted and measured: heavy setup is done, the main thread is free. */
  pageReady: boolean;
  /** Whether the 3D world is loading now (fast machines) or deliberately deferred until after the intro. */
  awaitScene: boolean;
  onIntro: (mode: IntroMode) => void;
  /** The intro has fully cleared the screen and scrolling is free. */
  onEnd: () => void;
}

export default function Intro({ scene, pageReady, awaitScene, onIntro, onEnd }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [done, setDone] = useState(false);
  // Low-power devices get the short version too: the film is a treat, not a toll.
  const [mode] = useState<IntroMode | 'none'>(() =>
    env.reducedMotion ? 'none' : seenBefore() || env.tier === 'low' ? 'quick' : 'cinematic',
  );
  const progress = useRef({ value: 0 });
  /** Read once when the film starts; a ref so a late font load cannot restart it. */
  const fontsLoaded = useRef(false);

  useLayoutEffect(() => {
    // index.html paints a static copy of the loading card before any JS runs; take over from it.
    document.getElementById('boot')?.remove();
    stopScroll();
    const html = document.documentElement;
    html.classList.add('is-loading');
    if (mode === 'cinematic') {
      html.classList.add(HOLD);
    }
    const t = window.setTimeout(() => setTimedOut(true), mode === 'cinematic' ? INTRO.maxWait : INTRO.quickWait);
    // Ask for the exact faces the first frames use. document.fonts.ready is not
    // enough: it resolves at once when nothing has been *requested* yet, which
    // let the film start on fallback metrics and the title jump at the handoff.
    const fonts = document.fonts;
    const loading = fonts
      ? Promise.all([fonts.load('760 1em "Mona Sans Variable"'), fonts.load('400 1em "Geist Mono Variable"')])
      : Promise.resolve();
    loading
      .then(() => {
        fontsLoaded.current = true;
        setFontsReady(true);
      })
      .catch(() => setFontsReady(true));
    return () => {
      window.clearTimeout(t);
      html.classList.remove(HOLD);
    };
  }, [mode]);

  // Count toward whatever has actually loaded. Fonts, the page's own setup and
  // the 3D world gate the start, so the film plays on a quiet main thread over
  // a live scene; INTRO.maxWait caps the wait so slow devices never sit here.
  const target = (fontsReady ? 35 : 10) + (pageReady ? 35 : 0) + (!awaitScene || scene !== 'loading' ? 30 : 0);
  const essentials = fontsReady && pageReady;
  const [graceOver, setGraceOver] = useState(false);
  useEffect(() => {
    if (!essentials) return;
    const t = window.setTimeout(() => setGraceOver(true), INTRO.sceneGrace);
    return () => window.clearTimeout(t);
  }, [essentials]);
  const finished = timedOut || (essentials && (!awaitScene || scene !== 'loading' || graceOver));

  useEffect(() => {
    const p = progress.current;
    const tween = gsap.to(p, {
      value: finished ? 100 : target,
      duration: mode !== 'cinematic' ? 0.2 : finished ? 0.45 : 1.4,
      ease: 'power2.out',
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(p.value)).padStart(3, '0');
        if (bar.current) bar.current.style.transform = `scaleX(${p.value / 100})`;
      },
    });
    return () => {
      tween.kill();
    };
  }, [target, finished, mode]);

  useEffect(() => {
    if (!finished || done) return;
    const el = root.current;
    if (!el) return;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* private mode: fine */
    }
    const html = document.documentElement;
    world.filming = true;
    const release = () => {
      html.classList.remove('is-loading', HOLD);
      world.filming = false;
      startScroll();
      setDone(true);
      onEnd();
    };

    if (mode === 'none') {
      onIntro('quick');
      release();
      return;
    }

    // The film's title handoff needs final font metrics. If the fonts are still
    // not here when the wait runs out, play the short version instead: its
    // character rise does not care what the glyphs measure.
    if (mode === 'quick' || !fontsLoaded.current) {
      const tl = gsap.timeline({ onComplete: release });
      tl.to(el.querySelectorAll('.intro-card > *'), { yPercent: -120, opacity: 0, duration: 0.4, stagger: 0.04, ease: EASE.in }, 0)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: EASE.inOut }, 0.25)
        .call(
          () => {
            html.classList.remove(HOLD);
            onIntro('quick');
          },
          [],
          0.5,
        );
      return () => {
        tl.kill();
        world.filming = false;
      };
    }

    // ---------- Cinematic ----------
    const box = el.querySelector<HTMLElement>('.intro-name')!;
    const copy1 = box.querySelector<HTMLElement>('.intro-l1')!;
    const copy2 = box.querySelector<HTMLElement>('.intro-l2')!;
    const real1 = document.querySelector<HTMLElement>('.hero .hero-line-1');
    const real2 = document.querySelector<HTMLElement>('.hero .hero-line-2');
    if (!real1 || !real2) {
      onIntro('quick');
      release();
      return;
    }

    // FLIP: lay the copy over the exact final rect of the real title, then
    // animate it *from* a centred, enlarged state into that rect.
    const r1 = real1.getBoundingClientRect();
    const r2 = real2.getBoundingClientRect();
    const w = Math.max(r1.right, r2.right) - Math.min(r1.left, r2.left);
    const h = r2.bottom - r1.top;
    gsap.set(box, { left: Math.min(r1.left, r2.left), top: r1.top, width: w, height: h });
    gsap.set(copy1, { left: r1.left - Math.min(r1.left, r2.left), top: 0 });
    gsap.set(copy2, { left: r2.left - Math.min(r1.left, r2.left), top: r2.top - r1.top });
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const fit = Math.min(INTRO.startScale, (vw * 0.92) / w);
    const startX = vw / 2 - (Math.min(r1.left, r2.left) + w / 2);
    const startY = vh / 2 - (r1.top + h / 2);
    gsap.set(box, { x: startX, y: startY, scale: fit, transformOrigin: '50% 50%' });

    const split = SplitText.create(copy1, { type: 'chars', aria: 'none' });
    const chars = split.chars as HTMLElement[];
    // The hero splits its title into characters for the cursor field. Splitting
    // drops kerning, so the copy must end in the same state as the real title
    // for the handoff to be pixel-identical: split both lines, or neither.
    const split2 = cursorFieldEnabled ? SplitText.create(copy2, { type: 'chars', aria: 'none' }) : null;
    const mid = (chars.length - 1) / 2;
    const em = parseFloat(getComputedStyle(copy1).fontSize) || 100;

    const card = el.querySelector<HTMLElement>('.intro-card')!;
    const labelSplit = SplitText.create(card.querySelector('.intro-label'), { type: 'chars', aria: 'none' });

    const charsAt = 0.25;
    const settleAt = charsAt + INTRO.charsIn + 0.1;
    const tl = gsap.timeline({ onComplete: release });
    tl
      // 1. The card dissolves: label characters lift away from the centre, the rule collapses.
      .to(labelSplit.chars, { yPercent: -140, opacity: 0, duration: 0.55, ease: EASE.in, stagger: { each: 0.014, from: 'center' } }, 0)
      .to(card.querySelector('.intro-rule'), { scaleX: 0, duration: 0.7, ease: EASE.inOut }, 0)
      .to(card.querySelector('.intro-meta'), { opacity: 0, duration: 0.3 }, 0)
      // 2. Camera push through the composition; the black veil thins as it travels.
      .to(el.querySelector('.intro-veil'), { opacity: 0, duration: 1.8, ease: 'power2.inOut' }, 0.15)
      // 3. The name: characters out of depth, spacing closing in, a slow push on the block.
      .set(box, { autoAlpha: 1 }, charsAt)
      .from(
        chars,
        {
          opacity: 0,
          x: (i) => (i - mid) * em * 0.42,
          z: () => gsap.utils.random(-1600, -600),
          rotateY: () => gsap.utils.random(-55, 55),
          rotateX: () => gsap.utils.random(-25, 25),
          duration: INTRO.charsIn,
          ease: EASE.out,
          stagger: { each: INTRO.charStagger, from: 'center' },
        },
        charsAt,
      )
      // Hidden until its wipe starts: at a zero-width clip the outline's stroke,
      // which paints outside the glyph box, would still leave a sliver.
      .set(copy2, { opacity: 0 }, 0)
      .set(copy2, { opacity: 1 }, charsAt + 0.3)
      .fromTo(copy2, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% 0% -10% 0%)', duration: 0.9, ease: EASE.inOut }, charsAt + 0.3)
      .to(box, { scale: fit * 0.95, duration: settleAt - charsAt, ease: 'none' }, charsAt)
      // Kerning comes back with whole words; the move hides the sub-pixel change.
      .call(() => (cursorFieldEnabled ? undefined : split.revert()), [], settleAt)
      // 4. The block travels into the hero; the page wakes up around it on the way.
      .to(box, { x: 0, y: 0, scale: 1, duration: INTRO.settle, ease: EASE.inOut }, settleAt)
      .call(() => onIntro('cinematic'), [], settleAt + INTRO.settle * 0.45)
      .fromTo(el.querySelector('.intro-skip'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.4)
      .to(el.querySelector('.intro-skip'), { opacity: 0, duration: 0.4 }, settleAt);

    // Impatient? Any input fast-forwards rather than cutting.
    const skip = () => tl.timeScale(INTRO.skipSpeed);
    const opts = { passive: true, once: true } as const;
    window.addEventListener('wheel', skip, opts);
    window.addEventListener('touchstart', skip, opts);
    window.addEventListener('keydown', skip, opts);
    window.addEventListener('pointerdown', skip, opts);
    return () => {
      tl.kill();
      split.revert();
      split2?.revert();
      labelSplit.revert();
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchstart', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
      world.filming = false;
    };
  }, [finished, done, onIntro, onEnd, mode]);

  if (done) return null;

  return (
    <div ref={root} className={`intro intro-${mode}`} aria-hidden="true">
      <div className="intro-veil" />
      <div className="intro-card">
        <p className="intro-label mono">
          {profile.firstName} {profile.lastName}
        </p>
        <span className="intro-rule">
          <span ref={bar} />
        </span>
        <p className="intro-meta mono">
          <span>Loading the world</span>
          <span ref={count}>000</span>
        </p>
      </div>
      {mode === 'cinematic' && <p className="intro-skip mono">Scroll or press any key to skip</p>}
      {mode === 'cinematic' && (
        <div className="intro-name">
          <span className="hero-line hero-line-1 intro-l1">{profile.firstName}</span>
          <span className="hero-line hero-line-2 intro-l2">{profile.lastName}</span>
        </div>
      )}
    </div>
  );
}
