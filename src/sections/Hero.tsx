import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { ArrowUpRight } from '../components/icons';
import { education, experience, profile } from '../data/profile';
import { projects } from '../data/projects';
import { skillClusters } from '../data/skills';
import { timeline } from '../data/timeline';
import { DESKTOP, env, MOTION_OK } from '../lib/device';
import { gsap, ScrollTrigger, SplitText } from '../lib/gsap';
import { goTo } from '../lib/scroll';
import { useMagnetic, useSectionTracker } from '../lib/hooks';
import { EASE } from '../lib/motion';
import { attachCursorField } from '../lib/typeField';
import { world, SECTION_TONE } from '../lib/world';
import type { IntroMode } from '../components/Intro';
import './Hero.css';

/** Hero numbers, all computed from src/data so they can never drift from the truth. */
function heroStats() {
  const firstYear = Number(timeline[0]?.year);
  const years = Number.isFinite(firstYear) ? new Date().getFullYear() - firstYear : 0;
  const grade = education[0]?.result?.match(/\d+%/)?.[0];
  const inUse = skillClusters.flatMap((c) => c.skills).filter((s) => s.status === 'using').length;
  return [
    years > 0 && { value: `+${years}`, label: 'years building for the web' },
    { value: String(projects.length).padStart(2, '0'), label: 'projects built' },
    grade && { value: grade, label: 'grade 10 boards' },
    { value: String(inUse), label: 'skills in real use' },
  ].filter((s): s is { value: string; label: string } => !!s);
}

/**
 * The landing page: huge bold capitals over three rim-lit glass forms (drawn by
 * the WebGL world behind the hero), with the facts floating around them on
 * hairline leaders. Dark, quiet, one accent.
 */
export default function Hero({ intro }: { intro: IntroMode | null }) {
  const root = useRef<HTMLElement>(null);
  const cta = useMagnetic<HTMLAnchorElement>(0.25);
  useSectionTracker(root, 'hero');
  const stats = heroStats();
  const now = experience.find((x) => x.current) ?? experience[0];

  // Scroll-out: the name separates (first line up and left, surname down and
  // right) and dims, the floating facts drift off at their own speeds, and the
  // glass forms lift away in the WebGL world (driven by world.heroOut).
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          world.heroOut = self.progress;
        },
      });

      const mm = gsap.matchMedia();
      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        gsap
          .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.5 } })
          .to('.hero-line-1', { xPercent: -8, yPercent: -40, opacity: 0.2 }, 0)
          .to('.hero-line-2', { xPercent: 6, yPercent: 30, opacity: 0.2 }, 0)
          .to('.hero-stat', { y: (i) => -60 - i * 30, opacity: 0, stagger: 0.02 }, 0)
          .to('.hero-copy, .hero-now, .hero-actions', { y: -50, opacity: 0 }, 0);
      });

      // Pointer parallax: each layer drifts by its own depth.
      if (env.finePointer && !env.reducedMotion) {
        const setters = gsap.utils.toArray<HTMLElement>('[data-depth]').map((layer) => ({
          depth: Number(layer.dataset.depth),
          x: gsap.quickTo(layer, 'x', { duration: 1.2, ease: 'power3.out' }),
          y: gsap.quickTo(layer, 'y', { duration: 1.2, ease: 'power3.out' }),
        }));
        const html = document.documentElement;
        const move = (e: PointerEvent) => {
          // Hold still while the intro's copy of the title is travelling into place.
          if (html.classList.contains('intro-hold')) return;
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          setters.forEach((s) => {
            s.x(nx * s.depth);
            s.y(ny * s.depth);
          });
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => window.removeEventListener('pointermove', move);
      }
    }, el);
    return () => ctx.revert();
  }, []);

  // Entrance: plays once when the opening hands over. After the cinematic film
  // the title is already in place; the facts draw their leaders in around it.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !intro) return;
    el.classList.add('is-ready');
    const lines = gsap.utils.toArray<HTMLElement>('.hero-line', el);
    const heroActive = () => world.heroOut < 0.25;
    if (env.reducedMotion) return;

    let detachField = () => {};
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const rest = (at: number) =>
        tl
          .fromTo('.hero-stat-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: EASE.inOut, stagger: 0.12 }, at)
          .fromTo('.hero-stat-body', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, at + 0.35)
          .fromTo('.hero-reveal', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, at + 0.15);
      if (intro === 'cinematic') {
        detachField = attachCursorField(lines, heroActive);
        rest(0);
      } else {
        const split = SplitText.create(lines, { type: 'chars', mask: 'chars', aria: 'none' });
        tl.from(split.chars, { yPercent: 115, duration: 1.4, stagger: { each: 0.035, from: 'start' } }, 0).call(
          () => {
            split.revert();
            detachField = attachCursorField(lines, heroActive);
          },
          [],
          1.8,
        );
        rest(0.4);
      }
    }, el);
    return () => {
      detachField();
      ctx.revert();
    };
  }, [intro]);

  const explore = (e: MouseEvent) => goTo('work', e);
  const contact = (e: MouseEvent) => goTo('contact', e);

  return (
    <section data-tone={SECTION_TONE.hero} id="top" ref={root} className="hero" aria-labelledby="hero-title" tabIndex={-1}>
      <h1 id="hero-title" className="sr-only">
        {profile.firstName} {profile.lastName}. {profile.roles.join(', ')}.
      </h1>

      <div className="hero-name" aria-hidden="true">
        <div className="hero-name-inner" data-depth="-12">
          <span className="hero-line hero-line-1">{profile.firstName}</span>
          <span className="hero-line hero-line-2">{profile.lastName}</span>
        </div>
      </div>

      <ul className="hero-stats" aria-label="At a glance">
        {stats.map((s, i) => (
          <li key={s.label} className={`hero-stat hero-stat-${i + 1}`} data-depth={i % 2 ? 18 : 10}>
            <span className="hero-stat-rule" aria-hidden="true" />
            <span className="hero-stat-body">
              <span className="hero-stat-value">{s.value}</span>
              <span className="hero-stat-label">{s.label}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="hero-copy hero-reveal">
        <p className="hero-roles mono">{profile.roles.join(' / ')}</p>
        <p className="hero-intro">{profile.intro}</p>
      </div>

      <div className="hero-actions glass hero-reveal">
        <a href="#work" className="hero-action" onClick={explore}>
          Explore the work
        </a>
        <a ref={cta} href="#contact" className="hero-action hero-action-primary" onClick={contact}>
          Get in touch
        </a>
      </div>

      {now && (
        <p className="hero-now hero-reveal">
          <span className="mono">Now building</span>
          <span className="hero-now-text">
            {now.organization}. {now.description}
          </span>
          {now.link && (
            <a href={now.link} target="_blank" rel="noopener noreferrer" className="hero-now-link">
              Visit
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </p>
      )}
    </section>
  );
}
