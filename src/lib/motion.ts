/**
 * The motion language in one place. Every timing and ease the site uses for
 * its big moves comes from here, so the whole film can be re-timed by editing
 * numbers rather than hunting through components.
 *
 * Rule of thumb: entrances use `expo.out` (fast arrival, long settle), handoffs
 * between states use `expo.inOut`, and nothing overshoots. No elastic, no back.
 */
export const EASE = {
  /** Arrivals: text, images, panels settling into place. */
  out: 'expo.out',
  /** Camera-like moves between two composed states. */
  inOut: 'expo.inOut',
  /** Things leaving frame. */
  in: 'power3.in',
  /** Pointer followers: responsive, never springy. */
  follow: 'power3.out',
} as const;

export const INTRO = {
  /**
   * Longest the loading card waits. Only fonts gate the film (the title FLIP
   * needs final metrics); the WebGL world fades in whenever it is ready, so a
   * slow GPU never holds the page hostage.
   */
  maxWait: 1200,
  /**
   * Once fonts and the page are ready, how long the film will still wait for
   * the 3D world. Short: on a slow network the world simply fades in mid-film.
   */
  sceneGrace: 350,
  /** Repeat visits in the same session skip the film and get this short version. */
  quickWait: 400,
  /** Characters of the first name flying in from depth. */
  charsIn: 0.85,
  /** Delay between characters. */
  charStagger: 0.035,
  /** Starting scale of the name block before it settles into the hero. */
  startScale: 1.45,
  /** The name block travelling into its final place. */
  settle: 0.9,
  /** Pressing a key, scrolling or clicking fast-forwards the intro by this factor. */
  skipSpeed: 6,
  /** If the intro has not handed over by then (script error, stalled font), show the page anyway. */
  failsafe: 6000,
} as const;

export const REVEAL = {
  /** Section headings: masked characters rising. */
  charDuration: 1.25,
  charStagger: 0.022,
  /** Paragraph lines and small reveals. */
  lineDuration: 1.1,
  lineStagger: 0.08,
  /** Where one-shot reveals fire, as a ScrollTrigger start. */
  start: 'top 82%',
} as const;

export const CURSOR = {
  dot: 0.08,
  ring: 0.42,
  /** How far the ring stretches along fast movement (0 disables). */
  stretch: 0.00008,
  maxStretch: 0.45,
  magnet: { duration: 0.7, ease: EASE.follow },
} as const;

export const CURTAIN = {
  /** Jumps longer than this many viewport heights use the curtain instead of a long scroll. */
  minDistance: 1.6,
  cover: 0.7,
  hold: 0.32,
  reveal: 0.9,
} as const;
