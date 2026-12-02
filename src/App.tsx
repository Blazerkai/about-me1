import { lazy, memo, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { env } from './lib/device';
import { ScrollTrigger } from './lib/gsap';
import { INTRO } from './lib/motion';
import { initScroll, scrollToTarget, startScroll } from './lib/scroll';
import { world } from './lib/world';
import Nav from './components/Nav';
import Intro, { type IntroMode } from './components/Intro';
import Cursor from './components/Cursor';
import Curtain from './components/Curtain';
import Frame from './components/Frame';
import MusicPlayer from './components/MusicPlayer';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import Experience from './sections/Experience';
import Milestones from './sections/Milestones';
import Skills from './sections/Skills';
import Contact from './sections/Contact';

const World = lazy(() => import('./scene/World'));

export type SceneState = 'loading' | 'ready' | 'failed';

/**
 * Everything below the hero. Memoised: it takes no props, so App's own state
 * changes (intro, scene, readiness) must not re-render ~1000 DOM nodes, which
 * used to cost a visible hitch right at the intro's handoff.
 */
const Sections = memo(function Sections() {
  return (
    <>
      <About />
      <Work />
      <Experience />
      <Milestones />
      <Skills />
      <Contact />
    </>
  );
});

/** Lets the browser finish what it is doing before a heavy, non-urgent job. */
const whenIdle = (fn: () => void) =>
  typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(fn, { timeout: 1500 }) : window.setTimeout(fn, 200);

export default function App() {
  const [intro, setIntro] = useState<IntroMode | null>(null);
  // The hero renders first; everything below the fold mounts in a transition
  // (React yields to the browser while rendering it), behind the intro.
  const [rest, setRest] = useState(false);
  const [scene, setScene] = useState<SceneState>(env.webgl ? 'loading' : 'failed');
  /*
   * Evaluating three.js and building the scene is ~0.7 s of uninterruptible
   * main thread on a mid-range phone. Fast machines on decent connections load it straight away (the
   * film waits briefly to open over the live world); everywhere else it loads
   * once the opening is over, so it can never freeze the film mid-shot.
   */
  // On a slow connection its download would also compete with the fonts the film needs.
  const [loadWorld, setLoadWorld] = useState((env.tier === 'high' && !env.slowNetwork) || env.reducedMotion);
  const [introEnded, setIntroEnded] = useState(false);
  useEffect(() => {
    if (loadWorld || !introEnded) return;
    const id = whenIdle(() => setLoadWorld(true));
    return () => {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(id);
      window.clearTimeout(id);
    };
  }, [loadWorld, introEnded]);

  useLayoutEffect(() => initScroll(env.reducedMotion), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    startTransition(() => setRest(true));
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Deep links (including the old site's #projects and #connect): the intro
  // holds scroll, so jump to the target once it hands off.
  useEffect(() => {
    if (!intro) return;
    const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (!target) return;
    ScrollTrigger.refresh();
    scrollToTarget(target, { immediate: true });
    target.focus({ preventScroll: true });
  }, [intro]);

  // Failsafe: whatever happens to the intro, the page must never stay hidden.
  useEffect(() => {
    if (intro) return;
    const t = window.setTimeout(() => {
      document.documentElement.classList.remove('is-loading', 'intro-hold');
      document.documentElement.classList.add('intro-failed');
      startScroll();
      setIntro('quick');
      setIntroEnded(true);
    }, INTRO.failsafe);
    return () => window.clearTimeout(t);
  }, [intro]);

  // Once the rest of the page exists and the fonts have landed (they change
  // line lengths), measure every scroll position exactly once. Each refresh
  // re-measures every pin on the page, so they are expensive; this used to run
  // three times during the opening. Only then may the film start, so it plays
  // on a quiet main thread.
  const [pageReady, setPageReady] = useState(false);
  useEffect(() => {
    if (!rest) return;
    let alive = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!alive) return;
      ScrollTrigger.refresh();
      setPageReady(true);
    });
    return () => {
      alive = false;
    };
  }, [rest]);

  const onSceneReady = useCallback(() => setScene('ready'), []);
  const onSceneFail = useCallback(() => setScene('failed'), []);
  const onIntro = useCallback((mode: IntroMode) => setIntro(mode), []);
  const onIntroEnd = useCallback(() => setIntroEnded(true), []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {scene !== 'failed' && loadWorld && (
        <Suspense fallback={null}>
          <World onReady={onSceneReady} onFail={onSceneFail} />
        </Suspense>
      )}
      <Frame intro={intro} />
      <div className="grain" aria-hidden="true" />

      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero intro={intro} />
        {rest && <Sections />}
      </main>

      <MusicPlayer />
      <Curtain />
      {env.finePointer && !env.reducedMotion && <Cursor />}
      <Intro scene={scene} pageReady={pageReady} awaitScene={loadWorld} onIntro={onIntro} onEnd={onIntroEnd} />
    </>
  );
}
