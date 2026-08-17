"use client";

import { useRef } from "react";
import gsap from "gsap";
import { experiments } from "@/lib/content";
import ChapterMark from "@/components/ui/ChapterMark";
import { useUIStore } from "@/lib/store";
import ExperimentSketch from "./ExperimentSketch";

const palette = ["#b9ff3f", "#4d7cff", "#ff5a36"];

function ExperimentCard({
  exp,
  index,
}: {
  exp: (typeof experiments)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const setCursor = useUIStore((s) => s.setCursor);
  const color = palette[index % palette.length];

  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateX: py * -8,
      rotateY: px * 8,
      duration: 0.5,
      ease: "power3.out",
      transformPerspective: 600,
    });
  }
  function onLeave() {
    setCursor("default");
    gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setCursor("link", "Soon")}
      onMouseLeave={onLeave}
      className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-sm border border-line p-6 will-change-transform transition-[border-color] duration-500 active:scale-[0.98] hover:border-line-strong"
    >
      <ExperimentSketch seed={index * 97 + exp.id.length} tag={exp.tag} color={color} />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at 70% 20%, ${color}22, transparent 60%)`,
        }}
      />
      <span
        className="relative font-mono-tech text-[10px] uppercase tracking-[0.25em]"
        style={{ color }}
      >
        {exp.tag}
      </span>
      <div className="relative">
        <h3 className="font-display text-2xl text-paper">{exp.title}</h3>
        <p className="mt-2 font-body text-sm leading-relaxed text-paper-dim">{exp.note}</p>
      </div>
    </div>
  );
}

export default function Experiments() {
  return (
    <section id="experiments" className="relative px-6 py-28 md:px-10 md:py-40">
      <ChapterMark index="03" label="Experiments" />
      <p className="mt-8 max-w-xl font-body text-paper-dim">
        Smaller studies — shader sketches and interaction prototypes, built to test an idea
        rather than ship a product.
      </p>

      <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {experiments.map((exp, i) => (
          <ExperimentCard key={exp.id} exp={exp} index={i} />
        ))}
      </div>
    </section>
  );
}
