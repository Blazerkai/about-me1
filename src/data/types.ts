/**
 * Content types for the portfolio.
 *
 * Everything the site renders comes from the files in src/data. Components never
 * hardcode profile facts, so updating the portfolio means editing data, not UI.
 *
 * Rule for every field: it must be true and verifiable (LinkedIn, the previous
 * portfolio, or the live project itself). If you can't verify it, leave it out.
 */

export type LinkKind = 'live' | 'code' | 'case' | 'archive';

export interface Link {
  label: string;
  href: string;
  kind?: LinkKind;
}

export interface ResponsiveImage {
  /** Large source, used on desktop. */
  src: string;
  /** Smaller source for phones. */
  srcSmall?: string;
  width: number;
  height: number;
  alt: string;
}

export interface Profile {
  firstName: string;
  lastName: string;
  /** ISO date. Used to compute the current age at runtime so it never goes stale. */
  birthDate?: string;
  location: string;
  /** Map coordinates of `location`, shown as a technical detail in the hero. */
  coordinates?: string;
  roles: string[];
  /** One short line under the name in the hero. Max ~20 words. */
  intro: string;
  /** Longer summary used for SEO and the About section. */
  summary: string;
  availability?: string;
  siteUrl: string;
}

export interface IdentityFacet {
  id: string;
  word: string;
  /** Optional: a facet can be just the word (and its 3D formation). */
  line?: string;
  facts?: string[];
}

export interface Education {
  institution?: string;
  qualification: string;
  result?: string;
  period?: string;
  subjects?: string[];
}

export interface Experience {
  role: string;
  organization: string;
  period: string;
  description?: string;
  current?: boolean;
  link?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date?: string;
  link?: string;
}

export interface Activity {
  name: string;
  detail?: string;
}

export interface Project {
  id: string;
  title: string;
  /** Short category label, e.g. "Student freelancing platform". */
  kind: string;
  year?: string;
  role?: string;
  status: 'Live' | 'Pre-launch' | 'In progress' | 'Completed' | 'Archived';
  tagline: string;
  summary: string;
  /** 2 to 4 concrete, verifiable points. The "case study" beats. */
  highlights: string[];
  stack: string[];
  links: Link[];
  image: ResponsiveImage;
}

export interface Milestone {
  id: string;
  /** The big "collectible" mark: a number, a short word. */
  mark: string;
  title: string;
  detail: string;
  year?: string;
  category: 'Academics' | 'Product' | 'Sport' | 'Competition' | 'Award' | 'Code';
  /** Optional image shown instead of `mark` (e.g. a logo). Should be a light mark on transparent. */
  logo?: string;
  /** Optional icon shown instead of `mark`. */
  icon?: 'football';
}

export interface TimelineEntry {
  year: string;
  title: string;
  detail: string;
  tag?: string;
}

/**
 * using: used in real work. learning: actively learning it.
 * exploring: an interest, not yet used in a project.
 */
export type SkillStatus = 'using' | 'learning' | 'exploring';

export interface Skill {
  name: string;
  status: SkillStatus;
  /** Where this skill shows up in real work (project ids or plain text). */
  evidence?: string[];
}

export interface SkillCluster {
  id: string;
  name: string;
  blurb: string;
  skills: Skill[];
}

export interface Social {
  id: 'github' | 'linkedin' | 'instagram' | 'discord' | 'spotify' | 'email' | 'hustlance';
  label: string;
  handle: string;
  /** Omit for handles that should be copied instead of opened (e.g. Discord). */
  href?: string;
  primary?: boolean;
}

export interface MusicConfig {
  provider: 'spotify';
  /** Spotify URI: spotify:track:..., spotify:playlist:... or spotify:album:... */
  uri: string;
  /** Public open.spotify.com link for the "Open in Spotify" button. */
  url: string;
  /** Shown before Spotify's metadata loads, or if it fails. */
  fallbackTitle: string;
  fallbackSubtitle: string;
}
