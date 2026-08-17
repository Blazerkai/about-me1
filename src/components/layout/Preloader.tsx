"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useUIStore } from "@/lib/store";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const setPreloaderDone = useUIStore((s) => s.setPreloaderDone);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const durationMs = reduced ? 200 : 1350;
    const start = performance.now();
    let raf: number;

    function tick(now: number) {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        exit();
      }
    }
    raf = requestAnimationFrame(tick);

    function exit() {
      const el = rootRef.current;
      if (!el) return;
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          setPreloaderDone(true);
        },
      });
      tl.to(el.querySelectorAll("[data-preloader-fade]"), {
        opacity: 0,
        duration: 0.4,
        ease: "power2.out",
      });
      tl.to(
        el,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.9,
          ease: "expo.inOut",
        },
        "-=0.15"
      );
    }

    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (barRef.current) {
      gsap.to(barRef.current, { scaleX: progress / 100, duration: 0.2, ease: "power1.out" });
    }
  }, [progress]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div data-preloader-fade className="flex flex-col items-center gap-6">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.35em] text-paper-dim">
          Initializing Signal
        </span>
        <span className="font-display text-6xl md:text-8xl tabular-nums text-paper">
          {String(progress).padStart(2, "0")}
        </span>
        <div className="h-px w-40 bg-line overflow-hidden md:w-56">
          <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-signal" />
        </div>
      </div>
    </div>
  );
}
