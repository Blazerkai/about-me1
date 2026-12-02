import { useLayoutEffect, useRef } from 'react';
import { SoccerBall } from '../components/icons';
import { milestones } from '../data/achievements';
import { DESKTOP, env, MOTION_OK } from '../lib/device';
import { gsap } from '../lib/gsap';
import { useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import Annotation from '../components/Annotation';
import { SECTION_TONE } from '../lib/world';
import './Milestones.css';

export default function Milestones() {
  const root = useRef<HTMLElement>(null);
  const pinWrap = useRef<HTMLDivElement>(null);
  useSectionTracker(root, 'milestones');
  useKinetic(root);

  useLayoutEffect(() => {
    const el = root.current;
    const wrap = pinWrap.current;
    if (!el || !wrap) return;
    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray<HTMLElement>('.plate');
      const mid = (plates.length - 1) / 2;
      const mm = gsap.matchMedia();

      // Desktop: the plates start as a stacked hand and deal out into a row.
      mm.add({ desktop: DESKTOP, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.desktop || !c.conditions.motion) return;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: wrap, start: 'top top', end: '+=110%', pin: true, scrub: 0.7 },
        });
        plates.forEach((p, i) => {
          const offset = i - mid;
          tl.fromTo(
            p,
            { xPercent: -offset * 88, y: Math.abs(offset) * 14, rotation: offset * 7, scale: 0.92 },
            { xPercent: 0, y: 0, rotation: 0, scale: 1, ease: 'power2.inOut', duration: 1 },
            0,
          );
        });
        return () => gsap.set(plates, { clearProps: 'all' });
      });

      mm.add({ mobile: `not all and ${DESKTOP}`, motion: MOTION_OK }, (c) => {
        if (!c.conditions?.mobile || !c.conditions.motion) return;
        gsap.from(plates, { y: 50, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: wrap, start: 'top 70%' } });
      });

      // Tilt toward the cursor, with a sheen that follows it across the surface.
      if (env.finePointer && !env.reducedMotion) {
        const cleanups = gsap.utils.toArray<HTMLElement>('.plate-inner').map((card) => {
          const rx = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3.out' });
          const ry = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3.out' });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            ry((x - 0.5) * 16);
            rx(-(y - 0.5) * 16);
            card.style.setProperty('--mx', `${x * 100}%`);
            card.style.setProperty('--my', `${y * 100}%`);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener('pointermove', move);
          card.addEventListener('pointerleave', leave);
          return () => {
            card.removeEventListener('pointermove', move);
            card.removeEventListener('pointerleave', leave);
          };
        });
        return () => cleanups.forEach((fn) => fn());
      }
    }, el);
    return () => ctx.revert();
  }, []);

  if (milestones.length === 0) return null;

  return (
    <section data-tone={SECTION_TONE.milestones} id="milestones" ref={root} className="milestones" aria-labelledby="ms-title">
      <div ref={pinWrap} className="ms-pin">
        <header className="ms-head container">
          <Annotation scene="milestones" parts={['Milestones', `${milestones.length} collected`]} />
          <h2 id="ms-title" className="ms-heading" data-kinetic="chars">
            Milestones
          </h2>
          <p className="ms-sub" data-kinetic="lines">Collected so far. Real ones only, no filler.</p>
        </header>
        <ul
          className="ms-row"
          tabIndex={0}
          aria-label="Milestones, scroll sideways on small screens"
          style={{ ['--count' as string]: milestones.length }}
        >
          {milestones.map((m) => (
            <li key={m.id} className="plate">
              <article className="plate-inner" aria-labelledby={`ms-${m.id}`}>
                <div className="plate-top mono">
                  <span>{m.category}</span>
                  {m.year && <span>{m.year}</span>}
                </div>
                <div className="plate-mark" aria-hidden="true">
                  {m.logo ? (
                    <img className="plate-logo" src={m.logo} alt="" width={180} height={159} />
                  ) : m.icon === 'football' ? (
                    <SoccerBall className="plate-icon" weight="light" />
                  ) : (
                    m.mark
                  )}
                </div>
                <div className="plate-bottom">
                  <h3 id={`ms-${m.id}`} className="plate-title">
                    {m.title}
                  </h3>
                  <p className="plate-detail">{m.detail}</p>
                </div>
                <span className="plate-sheen" aria-hidden="true" />
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
