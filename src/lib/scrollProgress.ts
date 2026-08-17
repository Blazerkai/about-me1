// High-frequency scroll/pointer values live outside React state so the R3F
// render loop (useFrame) can read them every frame without triggering
// component re-renders. UI-level state (active chapter, loaded flag) lives
// in the zustand store instead.

export type ScrollState = {
  progress: number; // 0..1 across the whole document
  velocity: number; // signed, smoothed scroll velocity
  scrollY: number;
};

export type PointerState = {
  x: number; // -1..1, normalized viewport space
  y: number; // -1..1
  targetX: number;
  targetY: number;
};

class Signal<T> {
  private value: T;
  constructor(initial: T) {
    this.value = initial;
  }
  get(): T {
    return this.value;
  }
  set(next: T) {
    this.value = next;
  }
}

export const scrollSignal = new Signal<ScrollState>({
  progress: 0,
  velocity: 0,
  scrollY: 0,
});

export const pointerSignal = new Signal<PointerState>({
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
});

// 0..1 progress through the Hero -> Work seam, driven by a dedicated
// ScrollTrigger in Work.tsx (independent of whole-document progress so the
// dissolve/punch-through choreography stays correct regardless of how long
// the rest of the page is).
export const transitionSignal = new Signal<number>(0);

// Optional color override (e.g. project hover) that scenes can lerp toward
// on top of their base chapter color. Null means "no override".
export const colorOverrideSignal = new Signal<string | null>(null);

export function updatePointer(clientX: number, clientY: number) {
  const w = typeof window !== "undefined" ? window.innerWidth : 1;
  const h = typeof window !== "undefined" ? window.innerHeight : 1;
  const state = pointerSignal.get();
  pointerSignal.set({
    ...state,
    targetX: (clientX / w) * 2 - 1,
    targetY: -((clientY / h) * 2 - 1),
  });
}
