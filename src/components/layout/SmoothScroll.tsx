"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollSignal } from "@/lib/scrollProgress";
import { useReducedMotionSetup } from "@/lib/useReducedMotion";
import { registerLenis } from "@/lib/lenisController";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  useReducedMotionSetup();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.09,
      smoothWheel: !reduced,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    registerLenis(lenis);

    let lastY = 0;
    lenis.on("scroll", ({ scroll, limit, velocity }: { scroll: number; limit: number; velocity: number }) => {
      const progress = limit > 0 ? scroll / limit : 0;
      scrollSignal.set({ progress, velocity, scrollY: scroll });
      lastY = scroll;
      ScrollTrigger.update();
    });

    function raf(time: number) {
      // gsap.ticker reports elapsed time in seconds; Lenis expects a
      // performance.now()-style millisecond timestamp for its internal
      // delta-time math, so this conversion is required — without it,
      // Lenis's animation effectively stalls (deltas ~1000x too small).
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value) {
        if (typeof value === "number") {
          lenis.scrollTo(value, { immediate: true });
        }
        return lastY;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
    });

    return () => {
      gsap.ticker.remove(raf);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
