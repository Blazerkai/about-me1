"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useUIStore } from "@/lib/store";
import { updatePointer } from "@/lib/scrollProgress";

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const variant = useUIStore((s) => s.cursorVariant);
  const label = useUIStore((s) => s.cursorLabel);

  useEffect(() => {
    const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isFine) return;

    const ring = ringRef.current!;
    const dot = dotRef.current!;
    const moveRing = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3.out" });
    const moveRingY = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3.out" });
    const moveDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const moveDotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });

    function onMove(e: MouseEvent) {
      moveRing(e.clientX);
      moveRingY(e.clientY);
      moveDot(e.clientX);
      moveDotY(e.clientY);
      updatePointer(e.clientX, e.clientY);
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const ring = ringRef.current;
    const txt = labelRef.current;
    if (!ring) return;

    const config: Record<string, { scale: number; bg: string; border: string }> = {
      default: { scale: 1, bg: "transparent", border: "var(--color-paper)" },
      project: { scale: 2.8, bg: "var(--color-signal)", border: "var(--color-signal)" },
      link: { scale: 1.8, bg: "transparent", border: "var(--color-signal)" },
      drag: { scale: 2.2, bg: "var(--color-depth)", border: "var(--color-depth)" },
      close: { scale: 1.6, bg: "transparent", border: "var(--color-ember)" },
    };
    const c = config[variant] ?? config.default;
    gsap.to(ring, {
      scale: c.scale,
      backgroundColor: c.bg,
      borderColor: c.border,
      duration: 0.35,
      ease: "power3.out",
    });
    if (txt) {
      gsap.to(txt, { opacity: variant === "project" ? 1 : 0, duration: 0.25 });
    }
  }, [variant]);

  return (
    <div className="custom-cursor-root">
      <div
        ref={dotRef}
        className="fixed left-0 top-0 z-[70] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper pointer-events-none"
      />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 z-[70] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border pointer-events-none flex items-center justify-center"
        style={{ borderColor: "var(--color-paper)" }}
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[9px] uppercase tracking-widest text-void opacity-0"
        >
          {label || "View"}
        </span>
      </div>
    </div>
  );
}
