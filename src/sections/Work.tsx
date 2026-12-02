import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, GithubLogo, Archive } from '../components/icons';
import { projects } from '../data/projects';
import type { Link } from '../data/types';
import { DESKTOP, MOTION_OK } from '../lib/device';
import { env } from '../lib/device';
import { gsap, ScrollTrigger, SplitText } from '../lib/gsap';
import { resolveHref, useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import { EASE } from '../lib/motion';
import { scrollToTarget } from '../lib/scroll';
import { SHAPES, world, SECTION_TONE } from '../lib/world';
import Annotation from '../components/Annotation';
import './Work.css';

const N = projects.length;
const pad = (n: number) => String(n).padStart(2, '0');

/*
 * Shape morphs for the project frames (clip-path insets, which interpolate).
 * The first project opens out of a circle: for a 16:10 frame, a 32% top and
 * bottom inset with a 38.75% side inset leaves a square 36% of the frame's
 * height. Percentage radii in inset() refer to the whole frame, not the inset
 * square, so the circle's radius is set in px from the measured height.
 * Later projects stretch open from a hairline across the frame.
 */
const CLIP = {
  circle: (frame: HTMLElement) => `inset(32% 38.75% 32% 38.75% round ${Math.round(frame.offsetHeight * 0.18)}px)`,
  line: 'inset(49.6% 0% 49.6% 0% round 0px)',
  open: 'inset(0% 0% 0% 0% round 0px)',
};

function LinkIcon({ kind }: { kind?: Link['kind'] }) {
  if (kind === 'code') return <GithubLogo size={16} weight="regular" aria-hidden="true" />;
  if (kind === 'archive') return <Archive size={16} weight="regular" aria-hidden="true" />;
  return <ArrowUpRight size={16} weight="regular" aria-hidden="true" />;
}

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  useSectionTracker(root, 'work');
  useKinetic(root);

  useLayoutEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.work-item');
      const indexBtns = gsap.utils.toArray<HTMLElement>('.work-index button');
      const indexBars = gsap.utils.toArray<HTMLElement>('.work-index-bar span');

      // The formation dissolves into a wide field as the work comes forward.
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        end: 'top 20%',
        onUpdate: (self) => {
          world.shape = SHAPES.blocks + self.progress;
        },
        onLeaveBack: () => {
          world.shape = SHAPES.blocks;
        },
      });

      const mm = gsap.matchMedia();

      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        const figs = items.map((it) => it.querySelector<HTMLElement>('.work-figure')!);
        const frames = items.map((it) => it.querySelector<HTMLElement>('.work-frame')!);
        const veils = items.map((it) => it.querySelector<HTMLElement>('.work-veil')!);
        const imgs = items.map((it) => it.querySelector<HTMLElement>('.work-figure img')!);
        const ghosts = items.map((it) => it.querySelector<HTMLElement>('.work-ghost')!);
        const infos = items.map((it) => it.querySelectorAll<HTMLElement>('.work-reveal'));
        const titleSplits = items.map((it) => SplitText.create(it.querySelector('.work-title'), { type: 'words,chars', mask: 'chars', aria: 'auto' }));
        const titles = titleSplits.map((sp) => sp.chars);

        // Opacity, not visibility: hidden projects stay focusable, and focusing one scrolls it into view.
        gsap.set(items, { opacity: 0, pointerEvents: 'none' });
        gsap.set(items[0], { opacity: 1, pointerEvents: 'auto' });
        gsap.set(figs, { transformPerspective: 1600 });

        // Scene 1 arrives while the stage scrolls into place: the frame flies in
        // from deep space as a circle and opens into a hard-edged rectangle.
        const enter = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: st, start: 'top bottom', end: 'top top', scrub: 0.6 } });
        // The frame only comes into view about a third of the way in, so the
        // circle holds until then and opens across the rest of the approach.
        enter
          .fromTo(figs[0], { z: -1100, rotateY: -22, rotateX: 6, opacity: 0 }, { z: 0, rotateY: -7, rotateX: 2, opacity: 1, duration: 1 }, 0)
          .fromTo(frames[0], { clipPath: () => CLIP.circle(frames[0]) }, { clipPath: CLIP.open, duration: 0.62, ease: 'power2.inOut' }, 0.38)
          .fromTo(veils[0], { opacity: 1 }, { opacity: 0, duration: 0.5 }, 0.3)
          .fromTo(imgs[0], { scale: 1.5 }, { scale: 1, duration: 0.62, ease: 'power2.out' }, 0.38)
          .fromTo(ghosts[0], { xPercent: 30, opacity: 0 }, { xPercent: 6, opacity: 1, duration: 0.5 }, 0.5);
        gsap
          .timeline({ scrollTrigger: { trigger: st, start: 'top 35%', toggleActions: 'play none none reverse' } })
          .from(titles[0], { yPercent: 118, rotate: 5, duration: 1.1, stagger: 0.025, ease: EASE.out }, 0)
          .from(infos[0], { y: 40, opacity: 0, duration: 1.1, stagger: 0.06, ease: EASE.out }, 0.1);

        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        items.forEach((item, i) => {
          // The ghost title drifts across the whole scene, slower than everything in front of it.
          tl.fromTo(ghosts[i], { xPercent: i === 0 ? 6 : 30, opacity: i === 0 ? 1 : 0 }, { xPercent: -38, opacity: 1, duration: 1 }, i);
          if (i > 0) {
            tl.set(item, { opacity: 1, pointerEvents: 'auto' }, i)
              .fromTo(figs[i], { z: -900, rotateY: -18, rotateX: 5, opacity: 0 }, { z: 0, rotateY: -7, rotateX: 2, opacity: 1, duration: 0.42, ease: 'power2.out' }, i)
              .fromTo(frames[i], { clipPath: CLIP.line }, { clipPath: CLIP.open, duration: 0.4, ease: 'power3.inOut' }, i + 0.04)
              .fromTo(veils[i], { opacity: 1 }, { opacity: 0, duration: 0.4 }, i + 0.1)
              .fromTo(imgs[i], { scale: 1.25 }, { scale: 1, duration: 0.55, ease: 'power2.out' }, i)
              .fromTo(titles[i], { yPercent: 118, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 0.3, stagger: 0.012, ease: 'power3.out' }, i + 0.1)
              .fromTo(infos[i], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: 'power3.out' }, i + 0.16);
          }
          if (i < N - 1) {
            tl.to(figs[i], { z: 420, rotateY: 10, opacity: 0, duration: 0.3, ease: 'power2.in' }, i + 0.72)
              .to(frames[i], { clipPath: 'inset(0% 0% 0% 100% round 0%)', duration: 0.28, ease: 'power3.in' }, i + 0.74)
              .to(titles[i], { yPercent: -118, duration: 0.2, stagger: 0.008, ease: 'power2.in' }, i + 0.72)
              .to(infos[i], { y: -30, opacity: 0, duration: 0.2, stagger: 0.02 }, i + 0.72)
              .to(ghosts[i], { opacity: 0, duration: 0.2 }, i + 0.8)
              .set(item, { opacity: 0, pointerEvents: 'none' }, i + 1);
          }
        });
        tl.to({}, { duration: 0.4 }, N - 0.4);

        let active = -1;
        pin.current = ScrollTrigger.create({
          trigger: st,
          start: 'top top',
          end: () => `+=${window.innerHeight * (N - 0.4)}`,
          pin: true,
          scrub: 0.5,
          animation: tl,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const local = self.progress * N; // timeline is N units long
            const k = Math.min(Math.floor(local + 0.25), N - 1);
            if (k !== active) {
              active = k;
              indexBtns.forEach((b, i) => b.setAttribute('aria-current', i === k ? 'true' : 'false'));
            }
            indexBars.forEach((bar, i) => {
              bar.style.transform = `scaleX(${Math.min(Math.max(local - i, 0), 1)})`;
            });
          },
        });

        // The frame leans toward the cursor and the screenshot slides the other
        // way inside it: two depth planes, so the image reads as a window.
        let untilt = () => {};
        if (env.finePointer) {
          const tilts = frames.map((f, i) => ({
            rx: gsap.quickTo(f, 'rotateX', { duration: 1, ease: EASE.follow }),
            ry: gsap.quickTo(f, 'rotateY', { duration: 1, ease: EASE.follow }),
            ix: gsap.quickTo(imgs[i], 'xPercent', { duration: 1.2, ease: EASE.follow }),
            iy: gsap.quickTo(imgs[i], 'yPercent', { duration: 1.2, ease: EASE.follow }),
          }));
          const move = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            tilts.forEach((t) => {
              t.ry(nx * 9);
              t.rx(-ny * 7);
              t.ix(-nx * 2.4);
              t.iy(-ny * 2.4);
            });
          };
          st.addEventListener('pointermove', move);
          untilt = () => st.removeEventListener('pointermove', move);
        }

        return () => {
          untilt();
          pin.current = null;
          titleSplits.forEach((sp) => sp.revert());
          gsap.set([...items, ...figs, ...frames, ...veils, ...imgs, ...ghosts], { clearProps: 'all' });
          items.forEach((_, i) => gsap.set(infos[i], { clearProps: 'all' }));
        };
      });

      // Phones: projects flow vertically; each image unmasks as it enters.
      mm.add({ mobile: `not all and ${DESKTOP}`, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.mobile || !c.conditions.motion) return;
        items.forEach((item) => {
          const fig = item.querySelector('.work-figure');
          const img = item.querySelector('.work-figure img');
          gsap.fromTo(fig, { clipPath: 'inset(18% 8% 18% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top 95%', end: 'top 40%', scrub: true } });
          gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.from(item.querySelectorAll('.work-title, .work-reveal'), {
            y: 30,
            opacity: 0,
            duration: 0.9,
            stagger: 0.05,
            ease: 'expo.out',
            scrollTrigger: { trigger: item.querySelector('.work-info'), start: 'top 85%' },
          });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  /** Keyboard users tabbing into a hidden project get scrolled to it. */
  const reveal = (i: number) => {
    const st = pin.current;
    if (!st) return;
    const span = st.end - st.start;
    const target = st.start + (span * (i + 0.5)) / N;
    const k = Math.min(Math.floor(((window.scrollY - st.start) / span) * N + 0.25), N - 1);
    if (k !== i) scrollToTarget(target, { immediate: true });
  };

  const jump = (i: number) => {
    const st = pin.current;
    if (!st) {
      document.getElementById(`project-${projects[i].id}`)?.scrollIntoView();
      return;
    }
    const span = st.end - st.start;
    scrollToTarget(st.start + (span * (i + 0.5)) / N);
  };

  return (
    <section data-tone={SECTION_TONE.work} id="work" ref={root} className="work" aria-labelledby="work-title" tabIndex={-1}>
      {/* Keeps old /#projects links working. */}
      <span id="projects" className="anchor-alias" aria-hidden="true" />
      <header className="work-head container">
        <Annotation scene="work" parts={['Selected work', `${N} projects`]} />
        <h2 id="work-title" className="work-heading" data-kinetic="chars">
          Things I've built.
        </h2>
        <p className="work-sub" data-kinetic="lines">
          From a student startup to an AI study tool for students with dyslexia.
        </p>
      </header>

      <div ref={stage} className="work-stage">
        <ol className="work-list">
          {projects.map((p, i) => (
            <li key={p.id} id={`project-${p.id}`} className="work-item" onFocusCapture={() => reveal(i)}>
              <span className="work-ghost" aria-hidden="true">
                {p.title}
              </span>
              <article className="work-info container" aria-labelledby={`work-${p.id}`}>
                <p className="work-count mono work-reveal">Project {pad(i + 1)}</p>
                <h3 id={`work-${p.id}`} className="work-title">
                  {p.title}
                </h3>
                <p className="work-meta mono work-reveal">
                  <span>{p.kind}</span>
                  {p.year && <span>{p.year}</span>}
                  <span className="work-status" data-status={p.status}>
                    {p.status}
                  </span>
                </p>
                <p className="work-tagline work-reveal">{p.tagline}</p>
                <p className="work-summary work-reveal">{p.summary}</p>
                <ul className="work-highlights work-reveal">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <ul className="work-stack work-reveal" aria-label="Built with">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <div className="work-links work-reveal">
                  {p.links.map((l) => {
                    const external = /^https?:/.test(l.href);
                    return (
                      <a
                        key={l.href}
                        href={resolveHref(l.href)}
                        className="work-link"
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        <span>{l.label}</span>
                        <LinkIcon kind={l.kind} />
                      </a>
                    );
                  })}
                </div>
              </article>

              <figure className="work-figure">
                <a
                  className="work-frame"
                  href={resolveHref(p.links[0].href)}
                  tabIndex={-1}
                  aria-hidden="true"
                  data-cursor="view"
                  data-cursor-label="View"
                  {...(/^https?:/.test(p.links[0].href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <img
                    src={p.image.src}
                    srcSet={p.image.srcSmall ? `${p.image.srcSmall} 900w, ${p.image.src} 1600w` : undefined}
                    sizes="(min-width: 900px) 58vw, 100vw"
                    width={p.image.width}
                    height={p.image.height}
                    alt={p.image.alt}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <span className="work-veil" />
                </a>
              </figure>
            </li>
          ))}
        </ol>

        <nav className="work-index" aria-label="Jump to project">
          {projects.map((p, i) => (
            <button key={p.id} type="button" onClick={() => jump(i)} aria-current={i === 0 ? 'true' : 'false'}>
              <span className="mono">{pad(i + 1)}</span>
              <span className="work-index-name">{p.title}</span>
              <span className="work-index-bar" aria-hidden="true">
                <span />
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
