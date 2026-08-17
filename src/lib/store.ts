import { create } from "zustand";
import type { ChapterId } from "./content";

export type CursorVariant = "default" | "project" | "link" | "drag" | "close";

type UIState = {
  isPreloaderDone: boolean;
  setPreloaderDone: (v: boolean) => void;
  activeChapter: ChapterId;
  setActiveChapter: (c: ChapterId) => void;
  cursorVariant: CursorVariant;
  cursorLabel: string;
  setCursor: (variant: CursorVariant, label?: string) => void;
  activeProject: string | null;
  setActiveProject: (id: string | null) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  isPreloaderDone: false,
  setPreloaderDone: (v) => set({ isPreloaderDone: v }),
  activeChapter: "identity",
  setActiveChapter: (c) => set({ activeChapter: c }),
  cursorVariant: "default",
  cursorLabel: "",
  setCursor: (variant, label = "") => set({ cursorVariant: variant, cursorLabel: label }),
  activeProject: null,
  setActiveProject: (id) => set({ activeProject: id }),
  reducedMotion: false,
  setReducedMotion: (v) => set({ reducedMotion: v }),
}));
