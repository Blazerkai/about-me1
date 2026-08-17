"use client";

import { useEffect, useRef } from "react";
import { skillNodes, type SkillNode } from "@/lib/content";

const groupColor: Record<SkillNode["group"], string> = {
  language: "#eeece6",
  frontend: "#4d7cff",
  backend: "#ff5a36",
  infra: "#8b8d93",
  creative: "#b9ff3f",
};

const LABEL_FONT = "500 11px JetBrains Mono, ui-monospace, monospace";

type Node = {
  data: SkillNode;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  r: number;
};

export default function SkillsConstellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes: Node[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let touchIdleTimer: ReturnType<typeof setTimeout> | null = null;

    function layout() {
      const rect = wrap!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.42;

      nodes = skillNodes.map((data, i) => {
        const angle = (i / skillNodes.length) * Math.PI * 2;
        const jitter = 0.65 + ((i * 37) % 100) / 100 / 2;
        const hx = cx + Math.cos(angle) * radius * jitter;
        const hy = cy + Math.sin(angle) * radius * jitter * 0.85;
        return {
          data,
          x: hx,
          y: hy,
          homeX: hx,
          homeY: hy,
          vx: 0,
          vy: 0,
          r: 3.2,
        };
      });
    }

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);

    // Pointer events unify mouse + touch, but a plain tap never fires
    // "move" — so touch needs its own start handler, plus a fade-out timer
    // since touch has no hover-leave equivalent once the finger lifts.
    function setPointer(clientX: number, clientY: number) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
      if (touchIdleTimer) clearTimeout(touchIdleTimer);
      if (isCoarsePointer) {
        touchIdleTimer = setTimeout(() => {
          pointer.active = false;
        }, 1400);
      }
    }
    function onMove(e: PointerEvent) {
      setPointer(e.clientX, e.clientY);
    }
    function onDown(e: PointerEvent) {
      setPointer(e.clientX, e.clientY);
    }
    function onLeave() {
      if (!isCoarsePointer) pointer.active = false;
    }
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let hoverIndex = -1;

    function frame() {
      ctx!.clearRect(0, 0, width, height);

      for (const n of nodes) {
        const dx = n.homeX - n.x;
        const dy = n.homeY - n.y;
        n.vx += dx * 0.02;
        n.vy += dy * 0.02;

        if (pointer.active) {
          const pdx = n.x - pointer.x;
          const pdy = n.y - pointer.y;
          const dist = Math.hypot(pdx, pdy);
          const radius = 110;
          if (dist < radius) {
            const force = ((radius - dist) / radius) * 2.2;
            n.vx += (pdx / (dist || 1)) * force;
            n.vy += (pdy / (dist || 1)) * force;
          }
        }

        n.vx *= 0.85;
        n.vy *= 0.85;
        n.x += n.vx;
        n.y += n.vy;
      }

      hoverIndex = -1;
      let hoverDist = 36;
      if (pointer.active) {
        nodes.forEach((n, i) => {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < hoverDist) {
            hoverDist = d;
            hoverIndex = i;
          }
        });
      }

      ctx!.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          const maxD = Math.min(width, height) * 0.24;
          if (d < maxD) {
            const alpha = (1 - d / maxD) * 0.16;
            ctx!.strokeStyle = `rgba(238,236,230,${alpha})`;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      ctx!.font = LABEL_FONT;
      ctx!.textBaseline = "middle";

      nodes.forEach((n, i) => {
        const isHover = i === hoverIndex;
        const color = groupColor[n.data.group];
        ctx!.beginPath();
        ctx!.fillStyle = color;
        ctx!.globalAlpha = isHover ? 1 : 0.85;
        ctx!.arc(n.x, n.y, isHover ? n.r * 2.1 : n.r, 0, Math.PI * 2);
        ctx!.fill();

        // Labels stay dimly visible at rest (crucial on touch, where hover
        // never happens) and brighten under the pointer.
        ctx!.fillStyle = isHover ? "#eeece6" : "rgba(238,236,230,0.38)";
        ctx!.globalAlpha = 1;
        ctx!.fillText(n.data.label, n.x + 10, n.y - (isHover ? 12 : 0));
      });

      raf = requestAnimationFrame(frame);
    }

    if (reduced) {
      frame();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (touchIdleTimer) clearTimeout(touchIdleTimer);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-[70vh] w-full min-h-[420px]">
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
