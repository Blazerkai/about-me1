// Shared motion vocabulary. Import these instead of hard-coding eases/durations
// so the whole site moves with one consistent hand.

export const ease = {
  out: "power3.out",
  inOut: "power3.inOut",
  outExpo: "expo.out",
  outQuart: "quart.out",
  soft: "sine.inOut",
} as const;

export const duration = {
  micro: 0.25,
  base: 0.6,
  section: 1.1,
  chapter: 1.6,
} as const;

export const stagger = {
  tight: 0.02,
  loose: 0.06,
} as const;
