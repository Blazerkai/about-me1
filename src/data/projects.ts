import type { Project } from './types';

import hustlanceLg from '../assets/projects/hustlance-1600.webp';
import hustlanceSm from '../assets/projects/hustlance-900.webp';
import studyLg from '../assets/projects/study-assistant-1600.webp';
import studySm from '../assets/projects/study-assistant-900.webp';
import phishLg from '../assets/projects/phishlens-1600.webp';
import phishSm from '../assets/projects/phishlens-900.webp';

/*
 * Order here is the order of the Work showcase.
 * Images are real screenshots of each project (1600px and 900px WebP, 16:10).
 * To add a project: drop two screenshots into src/assets/projects, import them
 * above and add an entry below.
 */
export const projects: Project[] = [
  {
    id: 'hustlance',
    title: 'Hustlance',
    kind: 'Student freelancing platform',
    year: '2026',
    role: 'Builder', // TODO(LinkedIn): use your exact title if different (e.g. Founder)
    status: 'Pre-launch', // hustlance.com currently shows "launching soon"
    tagline: 'Freelancing, built for students.',
    summary:
      'Most freelance marketplaces are built for professionals. Hustlance is student-only, so pricing, scope and communication stay beginner-friendly and students can land real clients.',
    highlights: [
      'Sellers keep an 85% revenue share on every sale',
      'Buyers browse gigs and courses or post a project for proposals',
      'Seller dashboard, messaging and order flow',
      'Free signup for buyers and sellers',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Firebase'],
    links: [{ label: 'hustlance.com', href: 'https://hustlance.com', kind: 'live' }],
    image: {
      src: hustlanceLg,
      srcSmall: hustlanceSm,
      width: 1600,
      height: 1000,
      alt: 'Hustlance homepage: "Student Freelancing, Find Work, Get Hired" with Start Selling and Browse Marketplace buttons.',
    },
  },
  {
    id: 'study-assistant',
    title: 'Study Assistant',
    kind: 'Dyslexia-friendly AI study tool',
    year: '2026',
    status: 'Completed',
    tagline: 'Study material, made readable.',
    summary:
      'An AI study assistant for students with dyslexia. Paste notes or upload a PDF or photo, and it simplifies the text, breaks it into short sections and reads it aloud one sentence at a time.',
    highlights: [
      'Summaries, key points and plain-language rewrites',
      'Read-aloud with the current sentence shown large',
      'Quizzes, flashcards, active recall and study plans',
      'Text size, spacing and high-contrast reading settings',
    ],
    stack: ['Python', 'Flask', 'JavaScript', 'SQLite', 'Gemini API'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/Blazerkai/dyslexia-study-assisstant', kind: 'code' }],
    image: {
      src: studyLg,
      srcSmall: studySm,
      width: 1600,
      height: 1000,
      alt: 'The Study Assistant: a "Smart Summaries & Explanations" page with a paragraph about photosynthesis pasted in, and tabs for Tutor Chat, Read Aloud, Quiz, Flashcards and Study Plan.',
    },
  },
  {
    id: 'phishlens',
    title: 'PhishLens',
    kind: 'Phishing investigation workbench',
    year: '2026',
    status: 'In progress', // v0.1.0; its README lists the next improvements
    tagline: 'Every verdict shows its evidence.',
    summary:
      'A defensive tool for investigating suspicious links, domains, emails and messages. It collects observable evidence, runs transparent rule-based analysis and returns an explainable verdict with an exportable report. There is no AI in the analysis path.',
    highlights: [
      'Analyses URLs, domains, DNS, TLS, redirects and email authentication (SPF, DKIM, DMARC)',
      'Spots lookalike domains: homoglyphs, typosquats and brands used as subdomains',
      'Interactive evidence graph, plus HTML, Markdown and JSON reports',
      '326 automated server tests, ~92% line coverage of the analysis engine',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Express', 'SQLite', 'Tailwind CSS'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/Blazerkai/phishlens', kind: 'code' }],
    image: {
      src: phishLg,
      srcSmall: phishSm,
      width: 1600,
      height: 1000,
      alt: 'PhishLens investigating a sample phishing email: a High risk verdict with a score of 100, led by a domain imitating PayPal, and each piece of evidence listed with its severity and the rule that found it.',
    },
  },
];
