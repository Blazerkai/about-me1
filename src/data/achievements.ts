import type { Milestone } from './types';
import hustlanceMark from '../assets/logos/hustlance-mark.png';

/*
 * Collectible milestones. Only verified entries belong here.
 *
 * TODO(LinkedIn): add competitions and awards from the "Honors & awards"
 * section of your LinkedIn. For example, if FUTUREX'26 is listed there:
 *
 *   {
 *     id: 'futurex-26',
 *     mark: "FX'26",
 *     title: "FUTUREX'26",
 *     detail: 'What you did or won, in one line.',
 *     year: '2026',
 *     category: 'Competition',
 *   },
 */
export const milestones: Milestone[] = [
  {
    id: 'cbse-10',
    mark: '95%',
    title: 'Grade 10 boards',
    detail: 'CBSE Board Examinations, overall score. Earned while shipping projects at the same time.',
    category: 'Academics',
  },
  {
    id: 'hustlance',
    mark: 'HL',
    logo: hustlanceMark,
    title: 'Started Hustlance',
    detail: 'A freelancing platform for students, now in pre-launch.',
    year: '2026',
    category: 'Product',
  },
  {
    id: 'school-football',
    mark: 'XI',
    icon: 'football',
    title: 'School football team',
    detail: 'Made it into the school football team.',
    year: '2024',
    category: 'Sport',
  },
  {
    id: 'first-live',
    mark: '\u201923',
    title: 'First site on the internet',
    detail: 'Two years after the first HTML page, a site of mine went live.',
    year: '2023',
    category: 'Code',
  },
];
