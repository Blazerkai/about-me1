"use client";

import { useEffect, useRef } from "react";

// Deterministic pseudo-random, seeded per card, so each experiment gets a
// stable-but-distinct pattern instead of every card looking identical.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Variant = "field" | "orbit" | "trace";

function pickVariant(tag: string): Variant {
  if (tag === "GLSL" || tag === "Compute") return "field";
  if (tag === "R3F") return "orbit";
  return "trace";
}

export default function ExperimentSketch({
  seed,
  tag,
  color = "#b9ff3f",
}: {
  seed: number;
  tag: string;
  color?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvas?.parentElement;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = seeded(seed + 1);
    const variant = pickVariant(tag);

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let visible = false;

    const points = Array.from({ length: 22 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.8,
      phase: rand() * Math.PI * 2,
      speed: 0.15 + rand() * 0.25,
    }));

    function layout() {
      const rect = wrap!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { threshold: 0.1 }
    );
    io.observe(wrap);

    function frame(now: number) {
      if (!visible) {
        raf = 0;
        return;
      }
      const t = now * 0.001;
      ctx!.clearRect(0, 0, width, height);

      if (variant === "field") {
        for (const p of points) {
          const px = p.x * width + Math.sin(t * p.speed + p.phase) * width * 0.03;
          const py = p.y * height + Math.cos(t * p.speed + p.phase) * height * 0.03;
          ctx!.beginPath();
          ctx!.fillStyle = color;
          ctx!.globalAlpha = 0.35 + 0.25 * Math.sin(t * p.speed + p.phase);
          ctx!.arc(px, py, p.r * (width / 260), 0, Math.PI * 2);
          ctx!.fill();
        }
      } else if (variant === "orbit") {
        const cx = width / 2;
        const cy = height / 2;
        const R = Math.min(width, height) * 0.32;
        ctx!.strokeStyle = color;
        ctx!.globalAlpha = 0.25;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.ellipse(cx, cy, R, R * 0.4, t * 0.15, 0, Math.PI * 2);
        ctx!.stroke();
        ctx!.beginPath();
        ctx!.ellipse(cx, cy, R * 0.7, R * 0.28, -t * 0.22, 0, Math.PI * 2);
        ctx!.stroke();
        points.slice(0, 6).forEach((p, i) => {
          const a = t * (0.3 + i * 0.05) + p.phase;
          const rr = R * (0.5 + (i % 3) * 0.2);
          const px = cx + Math.cos(a) * rr;
          const py = cy + Math.sin(a) * rr * 0.4;
          ctx!.globalAlpha = 0.8;
          ctx!.fillStyle = color;
          ctx!.beginPath();
          ctx!.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx!.fill();
        });
      } else {
        ctx!.strokeStyle = color;
        ctx!.globalAlpha = 0.45;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * width;
          const n =
            Math.sin(i * 0.35 + t * 0.6 + seed) * 0.5 +
            Math.sin(i * 0.12 - t * 0.3 + seed * 2) * 0.5;
          const y = height / 2 + n * height * 0.28;
          if (i === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.stroke();
      }

      ctx!.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    if (reduced) {
      visible = true;
      frame(0);
      visible = false;
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [seed, tag, color]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-70" />;
}
