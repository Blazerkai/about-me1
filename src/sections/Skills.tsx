import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Annotation from '../components/Annotation';
import { projects } from '../data/projects';
import { skillClusters } from '../data/skills';
import type { Skill, SkillCluster } from '../data/types';
import { MOTION_OK } from '../lib/device';
import { gsap } from '../lib/gsap';
import { useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import { EASE } from '../lib/motion';
import { SECTION_TONE } from '../lib/world';
import './Skills.css';

/**
 * Skills as a board, not a constellation. Every cluster is a card in a bento
 * grid sized to its content; choosing a project lights up exactly the skills
 * that project used. Same rule as before: no percentages, every "in use" skill
 * can point at real work.
 */

/** Bento placement on a 6-column grid: three rows that each add up to six. */
const LAYOUT: Record<string, { span: number; variant?: 'stone' | 'lichen' }> = {
  web: { span: 3 },
  stack: { span: 3 },
  ai: { span: 2 },
  backend: { span: 2 },
  security: { span: 2, variant: 'stone' },
  tools: { span: 3 },
  hardware: { span: 2 },
  building: { span: 1, variant: 'lichen' },
};
const ORDER = Object.keys(LAYOUT);

const STATUS_TEXT: Record<Skill['status'], string> = {
  using: 'in use',
  learning: 'something I am learning now',
  exploring: 'an interest I am exploring, not yet used in a project',
};

const usedIn = (skill: Skill, title: string) => skill.evidence?.includes(title) ?? false;

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const [project, setProject] = useState<string>('all');
  const [open, setOpen] = useState<string | null>(null);
  useSectionTracker(root, 'skills');
  useKinetic(root);

  const clusters = useMemo(
    () => ORDER.map((id) => skillClusters.find((c) => c.id === id)).filter((c): c is SkillCluster => !!c),
    [],
  );
  const allSkills = clusters.flatMap((c) => c.skills);
  const linkCount = allSkills.reduce((n, s) => n + (s.evidence?.filter((e) => projects.some((p) => p.title === e)).length ?? 0), 0);
  const active = projects.find((p) => p.id === project);
  const matchCount = active ? allSkills.filter((s) => usedIn(s, active.title)).length : allSkills.length;

  // Cards rise into place as the board scrolls in, a row at a time. fromTo with
  // an explicit end state: a plain from() re-run (React StrictMode mounts effects
  // twice in development) would read the hidden state as its target and stay hidden.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.sk-card',
          { y: 48, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.1, ease: EASE.out, stagger: 0.07, scrollTrigger: { trigger: '.sk-board', start: 'top 80%' } },
        );
        gsap.fromTo(
          '.sk-filter > *',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: EASE.out, stagger: 0.05, scrollTrigger: { trigger: '.sk-filter', start: 'top 88%' } },
        );
      });
    }, el);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section data-tone={SECTION_TONE.skills} id="skills" ref={root} className="skills" aria-labelledby="skills-title">
      <header className="sk-head container">
        <Annotation scene="skills" parts={['Skill graph', `${allSkills.length} skills`, `${linkCount} links to projects`]} />
        <h2 id="skills-title" className="sk-heading" data-kinetic="chars">
          How it all connects.
        </h2>
        <p className="sk-sub" data-kinetic="lines">
          No percentages. Pick a project and see exactly what it was built with.
        </p>
      </header>

      <div className="container">
        <div className="sk-filter" role="group" aria-label="Show the skills used in a project">
          {[{ id: 'all', title: 'Everything' }, ...projects].map((p) => (
            <button key={p.id} type="button" className="sk-tab" aria-pressed={project === p.id} onClick={() => setProject(p.id)}>
              {p.title}
            </button>
          ))}
          <p className="sk-count mono" aria-live="polite">
            {active ? `${matchCount} of ${allSkills.length} skills used in ${active.title}` : `${allSkills.length} skills across ${clusters.length} areas`}
          </p>
        </div>

        <div className={`sk-board${active ? ' is-filtered' : ''}`}>
          {clusters.map((c) => {
            const { span, variant } = LAYOUT[c.id];
            const hits = active ? c.skills.filter((s) => usedIn(s, active.title)).length : c.skills.length;
            const detail = c.skills.find((s) => `${c.id}:${s.name}` === open);
            return (
              <article
                key={c.id}
                className={`sk-card glass${variant ? ` sk-card--${variant}` : ''}${active && hits === 0 ? ' is-dim' : ''}`}
                style={{ gridColumn: `span ${span}` }}
                aria-labelledby={`sk-${c.id}`}
              >
                <header className="sk-card-head">
                  <h3 id={`sk-${c.id}`} className="sk-card-name mono">
                    {c.name}
                  </h3>
                  <span className="sk-card-count mono" aria-hidden="true">
                    {String(active ? hits : c.skills.length).padStart(2, '0')}
                  </span>
                </header>
                <p className="sk-card-blurb">{c.blurb}</p>
                <ul className="sk-chips">
                  {c.skills.map((s) => {
                    const id = `${c.id}:${s.name}`;
                    const match = active ? usedIn(s, active.title) : false;
                    return (
                      <li key={s.name}>
                        <button
                          type="button"
                          className={`sk-chip is-${s.status}${match ? ' is-match' : ''}${active && !match ? ' is-off' : ''}`}
                          aria-expanded={open === id}
                          onClick={() => setOpen(open === id ? null : id)}
                        >
                          {s.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {detail && (
                  <p className="sk-detail" role="status">
                    <strong>{detail.name}</strong> is {STATUS_TEXT[detail.status]}.
                    {detail.evidence?.length ? ` Used in ${detail.evidence.join(', ')}.` : ''}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <p className="sk-legend mono" aria-hidden="true">
          <span className="sk-legend-using">In use</span>
          <span className="sk-legend-learning">Learning</span>
          <span className="sk-legend-exploring">Exploring</span>
        </p>
      </div>
    </section>
  );
}
