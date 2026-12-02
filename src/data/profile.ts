import type { Activity, Certification, Education, Experience, IdentityFacet, Profile } from './types';

/*
 * SOURCES
 * [v1]  Previous portfolio, https://blazerkai.github.io/about-me1/ (archived at /about-me1/archive/)
 * [HL]  Hustlance live site and codebase, https://hustlance.com
 * [SA]  Dyslexia-Friendly Study Assistant, https://github.com/Blazerkai/dyslexia-study-assisstant
 * [PL]  PhishLens, https://github.com/Blazerkai/phishlens
 * [ME]  Told directly by Amudhan (interests in cybersecurity and OSINT)
 * [LI]  LinkedIn, https://www.linkedin.com/in/amudhan-nagarajan-538898355/
 *
 * LinkedIn blocks automated access, so nothing here was copied from it
 * automatically. Fields marked TODO(LinkedIn) are waiting for you to paste
 * the matching section from your LinkedIn profile.
 */

export const profile: Profile = {
  firstName: 'Amudhan',
  lastName: 'Nagarajan',
  birthDate: '2010-06-01', // [v1] age counter
  location: 'Dubai, UAE', // [v1]
  coordinates: '25.20°N 55.27°E', // Dubai city centre
  roles: ['Student', 'Builder', 'Developer', 'Entrepreneur', 'Footballer'],
  intro:
    'I build products for the web, from a student freelancing platform to an AI study assistant for students with dyslexia.',
  summary:
    'Amudhan Nagarajan is a student developer and builder from Dubai. He is building Hustlance, a freelancing platform for students, built a dyslexia-friendly AI study assistant, and is interested in cybersecurity and OSINT.',
  availability: 'Open to collaborations', // [v1] "open to collabs"
  siteUrl: 'https://blazerkai.github.io/about-me1/',
};

/** "More than code." Each facet is one beat of the scroll-driven About sequence. */
export const identity: IdentityFacet[] = [
  {
    id: 'technology',
    word: 'Technology',
    line: 'I want to know how things work, down to the hardware.',
    facts: ['Physics, electronics and robotics', 'Fluid dynamics and engineering', 'Arduino on the desk'], // [v1] interests + tools
  },
  {
    id: 'ai',
    word: 'AI',
    line: 'I built a study assistant that uses AI to make reading-heavy material easier for students with dyslexia.',
    facts: ['Dyslexia-friendly AI study assistant', 'Artificial Intelligence as a CBSE subject'], // [SA] [v1]
  },
  {
    id: 'software',
    word: 'Software',
    line: 'Frontend and backend both fascinate me. If it lives in a browser, I want to understand it.',
    facts: ['JavaScript, React, Next.js', 'Python and Flask', 'Learning Node.js in depth'], // [v1] [HL] [SA]
  },
  {
    id: 'cybersecurity',
    word: 'Cybersecurity',
    line: 'Curious about how systems get attacked and defended, and about OSINT: what open, public information can reveal.',
    facts: ['Built PhishLens, a phishing investigation tool', 'How attacks and defences work', 'OSINT: open-source intelligence'], // [PL] [ME]
  },
  {
    id: 'entrepreneurship',
    word: 'Entrepreneurship',
    line: 'Building Hustlance, a freelancing platform where every buyer and seller is a student.',
    facts: ['Sellers keep 85% of each sale', 'Free to join for buyers and sellers'], // [HL]
  },
  {
    id: 'football',
    word: 'Football',
    // Just the word and the ball: no position or other details, by request.
  },
  {
    id: 'building',
    word: 'Building',
    line: 'If I have an idea, I try to make it real. Zero to something that actually exists.',
    facts: ['Learn by shipping real, working sites', 'Ship fast, then iterate in the open'], // [v1]
  },
];

export const education: Education[] = [
  {
    // TODO(LinkedIn): add your school name, e.g. institution: 'Your School, Dubai'
    qualification: 'CBSE Grade 10 Board Examinations',
    result: '95% overall', // [v1]
    // TODO(LinkedIn): add the year, e.g. period: '2026'
    subjects: ['Mathematics', 'Science', 'English', 'Artificial Intelligence', 'Social Studies', 'Hindi'], // [v1]
  },
];

export const experience: Experience[] = [
  {
    // TODO(LinkedIn): replace with your exact title (e.g. "Founder") if LinkedIn lists one.
    role: 'Building',
    organization: 'Hustlance',
    period: '2026',
    description: 'A freelancing platform built exclusively for students.',
    current: true,
    link: 'https://hustlance.com',
  },
  // TODO(LinkedIn): add any other roles from the Experience section of your LinkedIn.
];

// TODO(LinkedIn): add entries from "Licenses & certifications". The site hides this list while it is empty.
export const certifications: Certification[] = [];

export const activities: Activity[] = [
  { name: 'Football' },
  // TODO(LinkedIn): add organizations, clubs or volunteering listed on your profile.
];

/** Interests: from the previous portfolio, plus cybersecurity and OSINT. */
export const interests = [
  'Cybersecurity',
  'OSINT',
  'Football',
  'Robotics',
  'Mathematics',
  'Electronics',
  'Sports Science',
  'Fluid Dynamics',
  'Engineering',
  'Physics',
];

/** Age in whole years, computed at runtime from birthDate. */
export function currentAge(now = new Date()): number | undefined {
  if (!profile.birthDate) return undefined;
  const born = new Date(profile.birthDate + 'T00:00:00');
  let age = now.getFullYear() - born.getFullYear();
  const beforeBirthday =
    now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}
