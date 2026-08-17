"use client";

import { useEffect, useState } from "react";
import { chapters } from "@/lib/content";
import { useUIStore } from "@/lib/store";
import { scrollToId } from "@/lib/lenisController";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import clsx from "clsx";

gsap.registerPlugin(ScrollTrigger);

export default function Nav() {
  const activeChapter = useUIStore((s) => s.activeChapter);
  const setActiveChapter = useUIStore((s) => s.setActiveChapter);
  const isPreloaderDone = useUIStore((s) => s.isPreloaderDone);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const triggers = chapters.map((chapter) =>
      ScrollTrigger.create({
        trigger: `#${chapter.id}`,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => setActiveChapter(chapter.id),
        onEnterBack: () => setActiveChapter(chapter.id),
      })
    );
    return () => triggers.forEach((t) => t.kill());
  }, [setActiveChapter]);

  const activeIndex = chapters.findIndex((c) => c.id === activeChapter);

  return (
    <>
      <div
        className={clsx(
          "pointer-events-none fixed inset-x-0 top-0 z-30 h-28 transition-opacity duration-700 md:h-36",
          isPreloaderDone ? "opacity-100" : "opacity-0"
        )}
        style={{
          background:
            "linear-gradient(to bottom, var(--color-void) 0%, transparent 100%)",
          opacity: 0.7,
        }}
        aria-hidden
      />
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-6 md:px-10 md:py-8 transition-opacity duration-700",
          isPreloaderDone ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <button
          onClick={() => scrollToId("identity")}
          className="font-mono-tech text-xs uppercase tracking-[0.3em] text-paper"
        >
          A—R
        </button>
        <div className="flex items-center gap-6">
          <span className="hidden font-mono-tech text-[11px] uppercase tracking-[0.3em] text-paper-dim md:inline">
            {String(activeIndex + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
          </span>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="font-mono-tech text-[11px] uppercase tracking-[0.3em] text-paper"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? "Close" : "Index"}
          </button>
        </div>
      </header>

      {/* desktop chapter rail */}
      <nav
        className={clsx(
          "fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex transition-opacity duration-700",
          isPreloaderDone ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        aria-label="Chapter navigation"
      >
        {chapters.map((chapter) => (
          <button
            key={chapter.id}
            onClick={() => scrollToId(chapter.id)}
            className="group flex items-center gap-3"
            aria-current={activeChapter === chapter.id}
          >
            <span
              className={clsx(
                "font-mono-tech text-[10px] uppercase tracking-[0.2em] opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                activeChapter === chapter.id ? "text-signal" : "text-paper-dim"
              )}
            >
              {chapter.label}
            </span>
            <span
              className={clsx(
                "block h-1.5 w-1.5 rounded-full border transition-all duration-300",
                activeChapter === chapter.id
                  ? "scale-125 border-signal bg-signal"
                  : "border-line-strong bg-transparent group-hover:border-paper"
              )}
            />
          </button>
        ))}
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-void/95 backdrop-blur-sm">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              onClick={() => {
                scrollToId(chapter.id);
                setMenuOpen(false);
              }}
              className="font-display text-4xl text-paper transition-colors hover:text-signal md:text-6xl"
            >
              <span className="mr-4 font-mono-tech text-base text-paper-dim">{chapter.index}</span>
              {chapter.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
