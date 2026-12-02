import { useLayoutEffect, useRef } from 'react';
import { currentAge, identity, profile } from '../data/profile';
import { DESKTOP, MOTION_OK } from '../lib/device';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import { EASE } from '../lib/motion';
import { SHAPES, world, SECTION_TONE } from '../lib/world';
import Annotation from '../components/Annotation';
import './About.css';

const N = identity.length;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useSectionTracker(root, 'about');
  useKinetic(root);

  const age = currentAge();
  const city = profile.location.split(',')[0];
  const statement = `${age ? `I'm ${age}, based in ${city}.` : `Based in ${city}.`} I write code, start things and stay curious about cybersecurity. Most of what I know, I learned by shipping it.`;

  useLayoutEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // The 3D formation belongs to the facets alone: it appears as their stage
      // arrives and is gone again once it leaves (the engine fades it).
      ScrollTrigger.create({
        trigger: st,
        start: 'top 65%',
        endTrigger: el,
        end: 'bottom 35%',
        onToggle: (self) => {
          world.formation = self.isActive;
        },
      });

      // The title rises through its masks while (via data-kinetic="approach")
      // the whole heading arrives from depth. The statement brightens word
      // by word as you read (data-kinetic="words").
      mm.add(MOTION_OK, () => {
        gsap.from('.about-title .about-title-inner', {
          yPercent: 100,
          duration: 1.4,
          ease: EASE.out,
          stagger: 0.1,
          scrollTrigger: { trigger: '.about-title', start: 'top 85%', toggleActions: 'play none none reverse' },
        });
      });

      const facets = gsap.utils.toArray<HTMLElement>('.facet');
      const indexItems = gsap.utils.toArray<HTMLElement>('.identity-index li');
      const bar = el.querySelector<HTMLElement>('.identity-progress span');
      let current = -1;
      const setActive = (k: number) => {
        if (k === current) return;
        current = k;
        indexItems.forEach((li, i) => li.classList.toggle('is-active', i === k));
      };

      // Desktop: pin the stage and scrub through the facets.
      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        facets.forEach((f, i) => {
          const word = f.querySelector('.facet-word-inner');
          const rest = f.querySelectorAll('.facet-line, .facet-facts li');
          // Some facets are just a word, so only animate the text that exists.
          const hasRest = rest.length > 0;
          tl.set(f, { opacity: 1 }, i).fromTo(word, { yPercent: 108 }, { yPercent: 0, duration: 0.32, ease: 'power3.out' }, i);
          if (hasRest) tl.fromTo(rest, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, stagger: 0.04, ease: 'power2.out' }, i + 0.1);
          if (i < N - 1) {
            tl.to(word, { yPercent: -108, duration: 0.24, ease: 'power2.in' }, i + 0.76);
            if (hasRest) tl.to(rest, { y: -18, opacity: 0, duration: 0.18 }, i + 0.76);
            tl.set(f, { opacity: 0 }, i + 1);
          }
        });
        tl.to({}, { duration: 0.35 }, N - 0.35);

        ScrollTrigger.create({
          trigger: st,
          start: 'top top',
          end: () => `+=${window.innerHeight * N * 0.8}`,
          pin: true,
          scrub: 0.4,
          animation: tl,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const local = self.progress * N;
            const k = Math.min(Math.floor(local), N - 1);
            world.shape = SHAPES.sphere + k + smooth(0, 0.4, local - k);
            setActive(k);
            if (bar) bar.style.transform = `scaleY(${self.progress})`;
          },
          onLeaveBack: () => {
            world.shape = SHAPES.sphere;
            setActive(-1);
          },
          onLeave: () => {
            world.shape = SHAPES.blocks;
          },
        });
        return () => gsap.set(facets, { clearProps: 'all' });
      });

      // Phones and reduced motion: facets flow in the page; each one morphs the scene.
      mm.add(`not all and ${DESKTOP}, (prefers-reduced-motion: reduce)`, () => {
        facets.forEach((f, i) => {
          // The facet box is tall with its text at the bottom, so key off the heading arriving.
          ScrollTrigger.create({
            trigger: f.querySelector('.facet-word') ?? f,
            start: 'top 80%',
            endTrigger: f,
            end: 'bottom 20%',
            onToggle: (self) => {
              if (self.isActive) world.shape = SHAPES.circuit + i;
            },
            onLeaveBack: () => {
              if (i === 0) world.shape = SHAPES.sphere;
            },
          });
          if (window.matchMedia(MOTION_OK).matches) {
            gsap.from(f.querySelectorAll('.facet-word-inner, .facet-line, .facet-facts li'), {
              y: 40,
              opacity: 0,
              duration: 1,
              stagger: 0.06,
              ease: 'expo.out',
              scrollTrigger: { trigger: f, start: 'top 75%' },
            });
          }
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section data-tone={SECTION_TONE.about} id="about" ref={root} className="about" aria-labelledby="about-title" tabIndex={-1}>
      <div className="about-intro container">
        <div className="about-text">
          <Annotation scene="about" parts={['Identity', `${identity.length} facets`, city]} />
          <h2 id="about-title" className="about-title" data-kinetic="approach">
            <span className="about-title-mask">
              <span className="about-title-inner">More than</span>
            </span>
            <span className="about-title-mask">
              <span className="about-title-inner">code.</span>
            </span>
          </h2>
          <p className="about-statement" data-kinetic="words">
            {statement}
          </p>
        </div>
      </div>

      <div ref={stage} className="identity">
        <div className="identity-grid container">
          <div className="identity-rail" aria-hidden="true">
            <ol className="identity-index mono">
              {identity.map((f) => (
                <li key={f.id}>{f.word}</li>
              ))}
            </ol>
            <div className="identity-progress">
              <span />
            </div>
          </div>

          <div className="identity-facets">
            {identity.map((f) => (
              <article
                key={f.id}
                className="facet"
                aria-labelledby={`facet-${f.id}`}
                style={{ ['--len' as string]: Math.max(f.word.length, 6) }}
              >
                <h3 id={`facet-${f.id}`} className="facet-word">
                  <span className="facet-word-inner">{f.word}</span>
                </h3>
                {f.line && <p className="facet-line">{f.line}</p>}
                {f.facts && f.facts.length > 0 && (
                  <ul className="facet-facts">
                    {f.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
