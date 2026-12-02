import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { CURTAIN } from './motion';
import { sceneFor } from './world';

let lenis: Lenis | null = null;

/**
 * Smooth scrolling for wheel and trackpad. Touch devices keep native scrolling
 * (Lenis leaves touch alone by default), which is what phones handle best.
 * Everything runs on GSAP's ticker so there is a single rAF loop for the site.
 */
export function initScroll(reducedMotion: boolean) {
  if (!reducedMotion) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

function tick(time: number) {
  lenis?.raf(time * 1000);
}

export function scrollToTarget(target: string | HTMLElement | number, opts: { immediate?: boolean } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6, immediate: opts.immediate, force: opts.immediate, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (typeof el === 'number') window.scrollTo({ top: el });
  else el?.scrollIntoView();
}

export function stopScroll() {
  lenis?.stop();
}

export function startScroll() {
  lenis?.start();
}

/** True when travelling to this id would use the curtain rather than a glide. */
export function willCut(id: string) {
  const el = document.getElementById(id);
  if (!el || !lenis || !curtain || !sceneFor(id)) return false;
  return Math.abs(el.getBoundingClientRect().top) > window.innerHeight * CURTAIN.minDistance;
}

type Scene = NonNullable<ReturnType<typeof sceneFor>>;
type CurtainPlayer = (scene: Scene, onCovered: () => void) => void;
let curtain: CurtainPlayer | null = null;

/** The Curtain component registers itself here; goTo uses it for long jumps. */
export function registerCurtain(player: CurtainPlayer) {
  curtain = player;
  return () => {
    if (curtain === player) curtain = null;
  };
}

/**
 * Travel to a section by id and move focus there (for keyboard and screen
 * reader users). Nearby sections glide; distant ones cut through the curtain
 * so the camera never whips through every pinned scene on the way.
 */
export function goTo(id: string, e?: { preventDefault(): void }, opts: { onCovered?: () => void } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  e?.preventDefault();
  const scene = sceneFor(id);
  if (curtain && scene && willCut(id)) {
    curtain(scene, () => {
      opts.onCovered?.();
      scrollToTarget(el, { immediate: true });
      ScrollTrigger.update();
      el.focus({ preventScroll: true });
    });
    return;
  }
  scrollToTarget(el);
  el.focus({ preventScroll: true });
}
