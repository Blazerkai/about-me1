import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { profile } from '../data/profile';
import { socials } from '../data/socials';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useMagnetic } from '../lib/hooks';
import { EASE } from '../lib/motion';
import { goTo, startScroll, stopScroll, willCut } from '../lib/scroll';
import { onSectionChange, sceneFor, world, type SectionId } from '../lib/world';
import './Nav.css';

const LINKS: { id: SectionId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

/** Which nav item lights up for each section. */
const OWNER: Partial<Record<SectionId, SectionId>> = { milestones: 'experience', skills: 'experience' };

const pad = (n: number) => String(n).padStart(2, '0');

function NavLink({ id, label, active, onNavigate }: { id: SectionId; label: string; active: boolean; onNavigate: (id: string) => (e: MouseEvent) => void }) {
  const ref = useMagnetic<HTMLAnchorElement>(0.28);
  return (
    <a ref={ref} href={`#${id}`} onClick={onNavigate(id)} aria-current={active ? 'true' : undefined} className="nav-link">
      {/* Two stacked copies: hovering rolls the label up through its mask. */}
      <span className="nav-link-roll">
        <span className="nav-link-text" data-label={label}>
          {label}
        </span>
      </span>
    </a>
  );
}

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const [active, setActive] = useState<SectionId>(world.section);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const sceneNum = useRef<HTMLSpanElement>(null);
  const sceneLabel = useRef<HTMLSpanElement>(null);
  const brand = useMagnetic<HTMLAnchorElement>(0.25);
  const menuBtn = useMagnetic<HTMLButtonElement>(0.3);
  /** False when the menu closes because we are travelling: focus goes to the destination instead. */
  const restoreFocus = useRef(true);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  // The scene readout: number and name roll through a mask when the scene changes.
  useEffect(() => {
    let roll: gsap.core.Timeline | null = null;
    const off = onSectionChange((id) => {
      setActive(OWNER[id] ?? id);
      const sc = sceneFor(id);
        const num = sceneNum.current;
        const label = sceneLabel.current;
        if (!sc || !num || !label) return;
        roll?.kill();
        roll = gsap
          .timeline()
          .to([num, label], { yPercent: -110, duration: 0.35, ease: EASE.in, stagger: 0.04 })
          .call(() => {
            num.textContent = pad(sc.index);
            label.textContent = sc.label;
          })
          .fromTo([num, label], { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: EASE.out, stagger: 0.05 });
    });
    return () => {
      off();
      roll?.kill();
    };
  }, []);

  // Compact after the first screen; hide while scrolling down, reveal on the way up.
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        el.classList.toggle('is-scrolled', y > 40);
        el.classList.toggle('is-hidden', self.direction === 1 && y > window.innerHeight * 0.9);
        if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => st.kill();
  }, []);

  // Full-screen menu. It opens as a circle growing out of the menu button and
  // closes back into it; links rise through masks. Locks scroll, traps focus.
  useEffect(() => {
    const el = menu.current;
    const btn = menuBtn.current;
    if (!el || !btn) return;
    if (!open) return;
    stopScroll();
    restoreFocus.current = true;
    document.documentElement.classList.add('menu-open');

    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 20;
    const inners = el.querySelectorAll<HTMLElement>('.menu-link-inner');
    const extras = el.querySelectorAll<HTMLElement>('.menu-index, .menu-social');

    menuTl.current?.kill();
    gsap.set(el, { visibility: 'visible', clipPath: `circle(0px at ${cx}px ${cy}px)` });
    menuTl.current = gsap
      .timeline()
      .to(el, { clipPath: `circle(${radius}px at ${cx}px ${cy}px)`, duration: 0.9, ease: EASE.inOut })
      .fromTo(inners, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: EASE.out }, 0.3)
      .fromTo(extras, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.03, ease: EASE.out }, 0.45);

    const focusables = () => Array.from(el.querySelectorAll<HTMLElement>('a, button'));
    focusables()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab') {
        const f = focusables();
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
      startScroll();
      if (restoreFocus.current) btn.focus({ preventScroll: true });
      // Close: links lift away, the circle shrinks back into the button.
      menuTl.current?.kill();
      menuTl.current = gsap
        .timeline({ onComplete: () => gsap.set(el, { visibility: 'hidden' }) })
        .to(inners, { yPercent: -110, duration: 0.4, stagger: 0.03, ease: EASE.in })
        .to(extras, { opacity: 0, duration: 0.25 }, 0)
        .to(el, { clipPath: `circle(0px at ${cx}px ${cy}px)`, duration: 0.7, ease: EASE.inOut }, 0.15);
    };
  }, [open, menuBtn]);

  useEffect(() => () => void menuTl.current?.kill(), []);

  const navigate = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    if (!open) {
      goTo(id);
      return;
    }
    if (willCut(id)) {
      // The curtain covers the menu; close it instantly underneath, then travel.
      restoreFocus.current = false;
      goTo(id, undefined, {
        onCovered: () => {
          startScroll();
          menuTl.current?.progress(1);
          setOpen(false);
        },
      });
      return;
    }
    // A short hop: let the menu close, then glide.
    restoreFocus.current = false;
    setOpen(false);
    window.setTimeout(() => goTo(id), 450);
  };

  return (
    <>
      <header ref={bar} className="nav">
        <div className="nav-left">
          <a ref={brand} href="#top" className="nav-brand" onClick={navigate('top')}>
            <span className="nav-brand-first">{profile.firstName}</span>{' '}
            <span className="nav-brand-last">{profile.lastName}</span>
            <span className="sr-only">, back to top</span>
          </a>
          <p className="nav-scene mono" aria-hidden="true">
            <span className="nav-scene-mask">
              <span ref={sceneNum}>00</span>
            </span>
            <span className="nav-scene-dash" />
            <span className="nav-scene-mask">
              <span ref={sceneLabel}>Opening</span>
            </span>
          </p>
        </div>
        <nav aria-label="Primary" className="nav-links">
          <ul>
            {LINKS.map((l) => (
              <li key={l.id}>
                <NavLink id={l.id} label={l.label} active={active === l.id} onNavigate={navigate} />
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={menuBtn}
          className="nav-menu-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav-menu-label">{open ? 'Close' : 'Menu'}</span>
          <span className="nav-menu-icon" aria-hidden="true" data-open={open} />
        </button>
        <span className="nav-progress" aria-hidden="true">
          <span ref={progress} />
        </span>
      </header>

      <div
        ref={menu}
        id="site-menu"
        className="menu"
        data-tone="slag"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        data-open={open}
        inert={!open}
      >
        <nav aria-label="Menu">
          <ul className="menu-links">
            {LINKS.map((l, i) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="menu-link" onClick={navigate(l.id)}>
                  <span className="menu-index mono">{pad(i + 1)}</span>
                  <span className="menu-mask">
                    <span className="menu-link-inner">{l.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="menu-socials">
          {socials
            .filter((s) => s.href && s.primary)
            .map((s) => (
              <li key={s.id}>
                <a className="menu-social mono" href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
        </ul>
      </div>
    </>
  );
}
