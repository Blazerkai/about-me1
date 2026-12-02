import type { SkillCluster } from './types';

/*
 * The skills constellation. No percentages: each skill is used in real work
 * ("using"), being learned ("learning"), or an interest not yet used in a
 * project ("exploring"). `evidence` names the projects where it shows up and
 * must match a project title in projects.ts.
 * Sources: previous portfolio skills list, the Hustlance, Study Assistant and
 * PhishLens codebases, and interests Amudhan named directly (OSINT).
 */
export const skillClusters: SkillCluster[] = [
  {
    id: 'web',
    name: 'Web',
    blurb: 'The browser is home base.',
    skills: [
      { name: 'HTML', status: 'using', evidence: ['Study Assistant'] },
      { name: 'CSS', status: 'using', evidence: ['Study Assistant'] },
      { name: 'JavaScript', status: 'using', evidence: ['Study Assistant'] },
      { name: 'Accessible design', status: 'using', evidence: ['Study Assistant'] },
      { name: 'Responsive design', status: 'using' },
      { name: 'Web animation', status: 'using' },
      { name: 'Three.js', status: 'using' },
      { name: 'Canvas API', status: 'using' },
    ],
  },
  {
    id: 'stack',
    name: 'App stack',
    blurb: 'What Hustlance runs on.',
    skills: [
      { name: 'React', status: 'using', evidence: ['Hustlance', 'PhishLens'] },
      { name: 'Next.js', status: 'using', evidence: ['Hustlance'] },
      { name: 'TypeScript', status: 'using', evidence: ['Hustlance', 'PhishLens'] },
      { name: 'Tailwind CSS', status: 'using', evidence: ['Hustlance', 'PhishLens'] },
      { name: 'Firebase', status: 'using', evidence: ['Hustlance'] },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    blurb: 'AI that makes studying easier.',
    skills: [
      { name: 'AI products', status: 'using', evidence: ['Study Assistant'] },
      { name: 'Gemini API', status: 'using', evidence: ['Study Assistant'] },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    blurb: 'The server side of things.',
    skills: [
      { name: 'Python', status: 'using', evidence: ['Study Assistant'] },
      { name: 'Flask', status: 'using', evidence: ['Study Assistant'] },
      { name: 'SQLite', status: 'using', evidence: ['Study Assistant', 'PhishLens'] },
      { name: 'Node.js', status: 'learning', evidence: ['PhishLens'] },
    ],
  },
  {
    id: 'security',
    name: 'Security',
    blurb: 'How systems get attacked and defended.',
    skills: [
      { name: 'Cybersecurity', status: 'using', evidence: ['PhishLens'] },
      { name: 'OSINT', status: 'exploring' },
    ],
  },
  {
    id: 'building',
    name: 'Entrepreneurship',
    blurb: 'Turning projects into products.',
    skills: [{ name: 'Marketplace product', status: 'using', evidence: ['Hustlance'] }],
  },
  {
    id: 'hardware',
    name: 'Hardware',
    blurb: 'Where code meets physics.',
    skills: [
      { name: 'Arduino', status: 'using' },
      { name: 'Electronics', status: 'learning' },
      { name: 'Physics simulation', status: 'learning' },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    blurb: 'The daily kit.',
    skills: [
      { name: 'Git', status: 'using' },
      { name: 'GitHub', status: 'using' },
      { name: 'GitHub Pages', status: 'using' },
      { name: 'VS Code', status: 'using' },
      { name: 'DevTools', status: 'using' },
      { name: 'Linux', status: 'using' },
    ],
  },
];
