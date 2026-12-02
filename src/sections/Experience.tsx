import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from '../components/icons';
import { activities, certifications, education, experience } from '../data/profile';
import { timeline } from '../data/timeline';
import { DESKTOP, MOTION_OK } from '../lib/device';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import Annotation from '../components/Annotation';
import { SECTION_TONE } from '../lib/world';
import './Experience.css';

/** Long single words stack in two halves (FOOT / BALL) so they can be set huge. */
function BigWord({ text }: { text: string }) {
  if (text.includes(' ') || text.length < 7) return <b className="now-big">{text}</b>;
  const mid = Math.ceil(text.length / 2);
  return (
    <b className="now-big">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, mid)}</span>
      <span aria-hidden="true">{text.slice(mid)}</span>
    </b>
  );
}

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const pinWrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useSectionTracker(root, 'experience');
  useKinetic(root);

  useLayoutEffect(() => {
    const el = root.current;
    const wrap = pinWrap.current;
    const tr = track.current;
    if (!el || !wrap || !tr) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        const distance = () => tr.scrollWidth - window.innerWidth;
        // The track leans slightly with scroll speed, then settles.
        const skew = gsap.quickTo(tr, 'skewX', { duration: 0.5, ease: 'power3.out' });
        const pan = gsap.to(tr, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              skew(gsap.utils.clamp(-3.5, 3.5, self.getVelocity() / -700));
            },
          },
        });
        // Velocity only updates while scrolling, so settle the lean when scrolling stops.
        const settle = () => skew(0);
        ScrollTrigger.addEventListener('scrollEnd', settle);

        // Each chapter's year fills in as it crosses the centre of the screen, and
        // the chapter turns to face the lens as it passes: the track reads as a
        // curved set the camera dollies along rather than a flat strip.
        gsap.utils.toArray<HTMLElement>('.chapter').forEach((ch) => {
          gsap.fromTo(
            ch,
            { rotateY: 26, z: -260, opacity: 0.35, transformPerspective: 1400 },
            {
              keyframes: { rotateY: [26, 0, -20], z: [-260, 0, -200], opacity: [0.35, 1, 0.5] },
              ease: 'none',
              scrollTrigger: { trigger: ch, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true },
            },
          );
          const year = ch.querySelector('.chapter-year-fill');
          if (year) {
            gsap.fromTo(
              year,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                ease: 'none',
                scrollTrigger: { trigger: ch, containerAnimation: pan, start: 'left 75%', end: 'left 25%', scrub: true },
              },
            );
          }
          gsap.from(ch.querySelectorAll('.chapter-body > *'), {
            y: 30,
            opacity: 0,
            stagger: 0.06,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: ch, containerAnimation: pan, start: 'left 70%', toggleActions: 'play none none reverse' },
          });
        });

        gsap.fromTo('.journey-rail span', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top top', end: () => `+=${distance()}`, scrub: true } });
        return () => {
          ScrollTrigger.removeEventListener('scrollEnd', settle);
          gsap.set(tr, { clearProps: 'all' });
        };
      });

      mm.add({ mobile: `not all and ${DESKTOP}`, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.mobile || !c.conditions.motion) return;
        gsap.utils.toArray<HTMLElement>('.chapter').forEach((ch) => {
          gsap.from(ch.querySelectorAll('.chapter-year, .chapter-body > *'), {
            y: 30,
            opacity: 0,
            stagger: 0.06,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: ch, start: 'top 80%' },
          });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section data-tone={SECTION_TONE.experience} id="experience" ref={root} className="journey" aria-labelledby="journey-title" tabIndex={-1}>
      <div ref={pinWrap} className="journey-pin">
        <div ref={track} className="journey-track">
          <header className="journey-intro">
            <Annotation scene="experience" parts={['Timeline', `${timeline[0]?.year ?? ''} to now`, `${timeline.length} chapters`]} />
            <h2 id="journey-title" className="journey-heading" data-kinetic="chars">
              The path
              <br />
              so far.
            </h2>
            <p className="journey-sub" data-kinetic="lines">Five years from a first HTML page to building a startup. Self-taught, one shipped project at a time.</p>
          </header>

          <ol className="journey-chapters">
            {timeline.map((t) => (
              <li key={t.year} className="chapter">
                <p className="chapter-year" aria-hidden="true">
                  <span className="chapter-year-outline">{t.year}</span>
                  <span className="chapter-year-fill">{t.year}</span>
                </p>
                <div className="chapter-body">
                  {t.tag && <p className="mono chapter-tag">{t.tag}</p>}
                  <h3 className="chapter-title">
                    <span className="sr-only">{t.year}: </span>
                    {t.title}
                  </h3>
                  <p className="chapter-detail">{t.detail}</p>
                </div>
              </li>
            ))}

            <li className="chapter chapter-now">
              <p className="chapter-year" aria-hidden="true">
                <span className="chapter-year-outline">Now</span>
                <span className="chapter-year-fill">Now</span>
              </p>
              <div className="chapter-body now-grid">
                {experience.map((x) => (
                  <div key={x.organization + x.role} className="now-card">
                    <p className="mono now-label">Experience</p>
                    <h3 className="now-title">{x.organization}</h3>
                    <p className="now-meta">
                      {x.role}
                      {x.period && <span>{x.current ? `${x.period}, present` : x.period}</span>}
                    </p>
                    {x.description && <p className="now-detail">{x.description}</p>}
                    {x.link && (
                      <a className="now-link" href={x.link} target="_blank" rel="noopener noreferrer">
                        Visit <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
                {education.map((e) => (
                  <div key={e.qualification} className="now-card">
                    <p className="mono now-label">Education</p>
                    <h3 className="now-title">
                      {e.result && <span className="now-result">{e.result}</span>}
                      {e.qualification}
                    </h3>
                    {(e.institution || e.period) && (
                      <p className="now-meta">
                        {e.institution}
                        {e.period && <span>{e.period}</span>}
                      </p>
                    )}
                    {e.subjects && <p className="now-detail">{e.subjects.join(', ')}</p>}
                  </div>
                ))}
                {certifications.length > 0 && (
                  <div className="now-card">
                    <p className="mono now-label">Certifications</p>
                    <ul className="now-list">
                      {certifications.map((c) => (
                        <li key={c.name}>
                          {c.link ? (
                            <a href={c.link} target="_blank" rel="noopener noreferrer">
                              {c.name}
                            </a>
                          ) : (
                            c.name
                          )}
                          <span>
                            {c.issuer}
                            {c.date ? `, ${c.date}` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {activities.length > 0 && (
                  <div className="now-card now-card-feature">
                    <p className="mono now-label">Off the keyboard</p>
                    <ul className="now-list">
                      {activities.map((a) => (
                        <li key={a.name}>
                          <BigWord text={a.name} />
                          {a.detail && <span>{a.detail}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          </ol>
        </div>
        <div className="journey-rail" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
