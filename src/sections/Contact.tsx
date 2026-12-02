import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowUpRight,
  ArrowUp,
  DiscordLogo,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  SpotifyLogo,
  EnvelopeSimple,
  Briefcase,
  Check,
  Copy,
  type IconComponent,
} from '../components/icons';
import { profile } from '../data/profile';
import { socials } from '../data/socials';
import type { Social } from '../data/types';
import { MOTION_OK } from '../lib/device';
import { gsap, SplitText } from '../lib/gsap';
import { goTo } from '../lib/scroll';
import { resolveHref, useMagnetic, useSectionTracker } from '../lib/hooks';
import { useKinetic } from '../lib/kinetic';
import { SECTION_TONE } from '../lib/world';
import Annotation from '../components/Annotation';
import './Contact.css';

const ICONS: Record<Social['id'], IconComponent> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  instagram: InstagramLogo,
  discord: DiscordLogo,
  spotify: SpotifyLogo,
  email: EnvelopeSimple,
  hustlance: Briefcase,
};

function ContactRow({ social }: { social: Social }) {
  const ref = useMagnetic<HTMLAnchorElement>(0.12);
  const Icon = ICONS[social.id];
  const external = social.href?.startsWith('http');
  return (
    <li>
      <a
        ref={ref}
        className="contact-row"
        href={social.href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <Icon className="contact-row-icon" size={22} weight="regular" aria-hidden="true" />
        <span className="contact-row-label">{social.label}</span>
        <span className="contact-row-handle mono">{social.handle}</span>
        <ArrowUpRight className="contact-row-arrow" size={22} aria-hidden="true" />
      </a>
    </li>
  );
}

function CopyHandle({ social }: { social: Social }) {
  const [copied, setCopied] = useState(false);
  const Icon = ICONS[social.id];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(social.handle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the handle is visible anyway */
    }
  };
  return (
    <button type="button" className="contact-chip" onClick={copy}>
      <Icon size={16} aria-hidden="true" />
      <span>
        {social.label} <span className="mono">{social.handle}</span>
      </span>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  );
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  useSectionTracker(root, 'contact');
  useKinetic(root);
  const primary = socials.filter((s) => s.primary && s.href);
  const secondary = socials.filter((s) => !s.primary);
  const year = new Date().getFullYear();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create('.finale-line', { type: 'chars', mask: 'chars', aria: 'none' });
        gsap.from(split.chars, {
          yPercent: 110,
          rotate: 6,
          ease: 'expo.out',
          duration: 1.4,
          stagger: 0.025,
          scrollTrigger: { trigger: '.finale-title', start: 'top 80%' },
        });
        gsap.from('.contact-row, .contact-lede, .contact-secondary > *', {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.07,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.contact-list', start: 'top 85%' },
        });
        // Exit: the title rises letter by letter as the page runs out, and the
        // end card's counter fills to 100 in step with the remaining scroll.
        const exit = SplitText.create('.exit-name .hero-line', { type: 'chars', mask: 'chars', aria: 'none' });
        gsap.from(exit.chars, {
          yPercent: 110,
          ease: 'none',
          stagger: 0.05,
          scrollTrigger: { trigger: '.exit-name', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        });
        const count = el.querySelector<HTMLElement>('.endcard-count');
        gsap.fromTo(
          '.endcard-rule span',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.endcard',
              start: 'top 90%',
              end: 'max',
              scrub: true,
              onUpdate: (self) => {
                if (count) count.textContent = String(Math.round(self.progress * 100)).padStart(3, '0');
              },
            },
          },
        );
        return () => {
          split.revert();
          exit.revert();
          if (count) count.textContent = '100';
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const toTop = (e: MouseEvent) => goTo('top', e);

  return (
    <section data-tone={SECTION_TONE.contact} id="contact" ref={root} className="contact" aria-labelledby="contact-title" tabIndex={-1}>
      {/* Keeps old /#connect links working. */}
      <span id="connect" className="anchor-alias" aria-hidden="true" />
      <div className="finale container">
        <Annotation scene="contact" parts={['Contact', profile.availability ?? 'Say hello']} />
        <h2 id="contact-title" className="finale-title" data-kinetic="recede">
          <span className="sr-only">Let's build something.</span>
          <span className="finale-line" aria-hidden="true">
            Let's build
          </span>
          <span className="finale-line finale-line-accent" aria-hidden="true">
            something.
          </span>
        </h2>
        <p className="contact-lede">
          {profile.availability ? `${profile.availability}. ` : ''}The fastest way to reach me is a message on any of these.
        </p>
        <ul className="contact-list">
          {primary.map((s) => (
            <ContactRow key={s.id} social={s} />
          ))}
        </ul>
        <div className="contact-secondary">
          {secondary.map((s) => {
            if (!s.href) return <CopyHandle key={s.id} social={s} />;
            const Icon = ICONS[s.id];
            return (
              <a key={s.id} className="contact-chip" href={s.href} target="_blank" rel="noopener noreferrer">
                <Icon size={16} aria-hidden="true" />
                <span>{s.label}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>

      {/* The last frame echoes the first: the opening's loading card, now
          counting to the end of the page, then the hero title one final time. */}
      <div className="endcard" aria-hidden="true">
        <div className="endcard-card">
          <p className="endcard-label mono">
            {profile.firstName} {profile.lastName}
          </p>
          <span className="endcard-rule">
            <span />
          </span>
          <p className="endcard-meta mono">
            <span>End of reel</span>
            <span className="endcard-count">100</span>
          </p>
        </div>
      </div>
      <p className="exit-name" aria-hidden="true">
        <span className="hero-line hero-line-1">{profile.firstName}</span>
        <span className="hero-line hero-line-2">{profile.lastName}</span>
      </p>

      <footer className="footer container">
        <p>
          © {year} {profile.firstName} {profile.lastName}
        </p>
        <p className="footer-mid">
          <a href={resolveHref('archive/')}>Previous portfolio</a>
        </p>
        <a href="#top" className="footer-top" onClick={toTop}>
          Back to top <ArrowUp size={14} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
