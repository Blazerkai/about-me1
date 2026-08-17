"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { profile } from "@/lib/content";
import { useUIStore } from "@/lib/store";
import MagneticButton from "@/components/ui/MagneticButton";
import { scrollToId } from "@/lib/lenisController";

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isPreloaderDone = useUIStore((s) => s.isPreloaderDone);

  useEffect(() => {
    if (!isPreloaderDone || !rootRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.1 });
      tl.fromTo(
        "[data-hero-eyebrow]",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
      )
        .fromTo(
          "[data-hero-line]",
          { yPercent: 110 },
          { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.09 },
          "-=0.35"
        )
        .fromTo(
          "[data-hero-sub]",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.5"
        )
        .fromTo(
          "[data-hero-meta] > *",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 },
          "-=0.4"
        );
    }, rootRef);
    return () => ctx.revert();
  }, [isPreloaderDone]);

  return (
    <section
      id="identity"
      className="relative flex min-h-[100svh] flex-col justify-between px-6 pb-10 pt-28 md:px-10 md:pb-14 md:pt-32"
      ref={rootRef}
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[65%]"
        style={{
          background:
            "linear-gradient(105deg, var(--color-void) 0%, var(--color-void) 30%, transparent 75%)",
        }}
        aria-hidden
      />

      <div>
        <span
          data-hero-eyebrow
          className="font-mono-tech text-[11px] uppercase tracking-[0.35em] text-paper-dim"
        >
          Chapter 01 — Identity
        </span>

        <h1 className="mt-6 font-display font-medium leading-[0.92] text-paper">
          <span className="block overflow-hidden text-[13vw] md:text-[8.5vw]">
            <span data-hero-line className="block">
              {profile.name}
            </span>
          </span>
          <span className="block overflow-hidden text-[13vw] md:text-[8.5vw]">
            <span data-hero-line className="block text-paper-dim">
              {profile.role}.
            </span>
          </span>
        </h1>

        <p
          data-hero-sub
          className="mt-8 max-w-md font-body text-base leading-relaxed text-paper-dim md:text-lg"
        >
          {profile.tagline}
        </p>
      </div>

      <div
        data-hero-meta
        className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
      >
        <div className="flex gap-10">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
              Role
            </span>
            <p className="mt-1 font-mono-tech text-sm text-paper">{profile.roleSecondary}</p>
          </div>
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
              Based in
            </span>
            <p className="mt-1 font-mono-tech text-sm text-paper">{profile.location}</p>
          </div>
        </div>

        <MagneticButton
          onClick={() => scrollToId("work")}
          cursorLabel="Scroll"
          className="group flex items-center gap-3 self-start"
        >
          <span className="font-mono-tech text-xs uppercase tracking-[0.3em] text-paper">
            Enter the Work
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong transition-colors group-hover:border-signal group-hover:text-signal">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path
                d="M2 7h10M8 3l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </MagneticButton>
      </div>
    </section>
  );
}
