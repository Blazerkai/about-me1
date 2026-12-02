/**
 * Shared scene state. Sections write to it from ScrollTrigger callbacks and the
 * WebGL loop reads it every frame. Plain mutable object on purpose: continuous
 * values must never go through React state.
 */
export type SectionId = 'hero' | 'about' | 'work' | 'experience' | 'milestones' | 'skills' | 'contact';

export const world = {
  /** Pointer in normalized device coords, -1..1. */
  pointer: { x: 0, y: 0 },
  /** 0..1 as the hero scrolls out of view. The hero's cursor field rests past 0.25. */
  heroOut: 0,
  /**
   * Formation morph position. Integer = a shape, fraction = morphing to the next.
   * 0 sphere, 1 circuit, 2 neural, 3 stack, 4 padlock, 5 growth, 6 football,
   * 7 blocks, 8 field, 9 ring. The About facets use 1-7 in order.
   */
  shape: 0,
  /** Which section is in view. Controls where the formation shows and the chapter tone. */
  section: 'hero' as SectionId,
  /** True while the About facets are on screen: the only place the 3D formation shows. */
  formation: false,
  /** 0..1 pulse that warms the formation for a beat; decays in the render loop. */
  energy: 0,
  /**
   * True while the opening film (or its short version) is playing. Heavy
   * one-off work (compiling the 3D scene, building formations) waits for it to
   * end, so the film never stutters.
   */
  filming: false,
};

/**
 * Colour chapters. Each section is painted in one of the four brand colours;
 * the WebGL world is transparent and re-inks itself to suit (see engine), and
 * fixed chrome (nav, cursor, ruler) follows the chapter under it via
 * html[data-tone]. Proportions follow the brand: Alpine Ice leads, Volcanic
 * Slag and Summit Stone carry the middle, Lichen Green closes.
 */
export type Tone = 'ice' | 'slag' | 'stone' | 'lichen';
export const SECTION_TONE: Record<SectionId, Tone> = {
  hero: 'slag',
  about: 'ice',
  work: 'slag',
  experience: 'stone',
  milestones: 'stone',
  skills: 'slag',
  contact: 'lichen',
};

/** The film's scenes in order: the nav readout and the travel curtain name them. */
export const SCENES: { id: SectionId; label: string }[] = [
  { id: 'hero', label: 'Opening' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

/** Scene number and label for a section id, or for a DOM id like "top". */
export function sceneFor(id: string) {
  const sid = id === 'top' ? 'hero' : id;
  const i = SCENES.findIndex((sc) => sc.id === sid);
  return i < 0 ? null : { index: i, label: SCENES[i].label };
}

type Listener = (id: SectionId) => void;
const sectionListeners = new Set<Listener>();

export function setSection(id: SectionId) {
  if (world.section === id) return;
  world.section = id;
  document.documentElement.dataset.tone = SECTION_TONE[id];
  document.documentElement.dataset.section = id;
  sectionListeners.forEach((fn) => fn(id));
}

export function onSectionChange(fn: Listener) {
  sectionListeners.add(fn);
  return () => {
    sectionListeners.delete(fn);
  };
}

export const SHAPES = {
  sphere: 0,
  circuit: 1,
  neural: 2,
  stack: 3,
  padlock: 4,
  growth: 5,
  football: 6,
  blocks: 7,
  field: 8,
  ring: 9,
} as const;
