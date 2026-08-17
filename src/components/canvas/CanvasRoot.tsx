"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import CoreField from "./CoreField";
import CameraRig from "./CameraRig";
import Effects from "./Effects";
import { useUIStore } from "@/lib/store";

export default function CanvasRoot() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches
  );
  const [dprCap, setDprCap] = useState(1.5);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const quality: "low" | "high" = isMobile || reducedMotion ? "low" : "high";
  const particleCount = quality === "low" ? 900 : 3200;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden>
      <Canvas
        dpr={[1, dprCap]}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        camera={{ fov: 45, near: 0.1, far: 20, position: [0, 0, 5.2] }}
        onCreated={({ gl }) => gl.setClearColor("#0a0a0c", 1)}
      >
        <PerformanceMonitor
          onIncline={() => setDprCap(2)}
          onDecline={() => setDprCap(1)}
          flipflops={2}
        />
        <Suspense fallback={null}>
          <CoreField
            particleCount={particleCount}
            quality={quality}
            offset={isMobile ? [0.15, 0.55, -0.6] : [0.9, -0.15, 0]}
          />
          {!reducedMotion && <CameraRig />}
          <Effects quality={quality} />
        </Suspense>
      </Canvas>
    </div>
  );
}
