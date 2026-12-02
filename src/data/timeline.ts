import type { TimelineEntry } from './types';

/** The Experience chapter. Years and events come from the previous portfolio's dev timeline. */
export const timeline: TimelineEntry[] = [
  { year: '2021', title: 'First HTML page', detail: 'Wrote a first web page and got hooked instantly.', tag: 'Start' },
  { year: '2022', title: 'CSS and JavaScript', detail: 'Moved past static pages to the first real projects.', tag: 'Learning' },
  { year: '2023', title: 'First live site', detail: 'Shipped a site to the public internet for the first time.', tag: 'Shipping' },
  { year: '2024', title: 'Three.js and the browser as a canvas', detail: 'Particle scenes, custom cursors and browser mini-games.', tag: 'Creative code' },
  {
    year: '2026',
    title: 'Hustlance, and an AI study assistant',
    detail: 'Building a freelancing platform for students, and a study tool that makes reading easier for students with dyslexia.',
    tag: 'Startup and AI',
  },
];
