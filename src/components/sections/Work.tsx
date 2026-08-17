"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/lib/content";
import ChapterMark from "@/components/ui/ChapterMark";
import { useUIStore } from "@/lib/store";
import SplitText from "@/components/ui/SplitText";
import { transitionSignal, colorOverrideSignal } from "@/lib/scrollProgress";

gsap.registerPlugin(ScrollTrigger);

function ProjectRow({ project }: { project: (typeof projects)[number] }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const setCursor = useUIStore((s) => s.setCursor);
  const setActiveProject = useUIStore((s) => s.setActiveProject);

  function onEnter() {
    setCursor("project", "View");
    colorOverrideSignal.set(project.color);
    gsap.to(panelRef.current, { scale: 1, opacity: 1, duration: 0.55, ease: "power3.out" });
    gsap.to(rowRef.current, { x: 8, duration: 0.55, ease: "power3.out" });
    gsap.to(washRef.current, { opacity: 1, duration: 0.6, ease: "power3.out" });
  }
  function onLeave() {
    setCursor("default");
    colorOverrideSignal.set(null);
    gsap.to(panelRef.current, { scale: 0.85, opacity: 0, duration: 0.45, ease: "power3.out" });
    gsap.to(rowRef.current, { x: 0, duration: 0.45, ease: "power3.out" });
    gsap.to(washRef.current, { opacity: 0, duration: 0.5, ease: "power3.out" });
  }
  function onMove(e: React.MouseEvent) {
    if (!panelRef.current) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const relY = e.clientY - rect.top - rect.height / 2;
    gsap.to(panelRef.current, { y: relY * 0.25, duration: 0.6, ease: "power3.out" });
  }

  return (
    <div
      className="group relative border-b border-line"
      style={{ "--proj-color": project.color } as React.CSSProperties}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onMouseMove={onMove}
    >
      {/* full-row wash tinted by the project's own color — the row itself
          shifts environment on hover, not just a small floating swatch */}
      <div
        ref={washRef}
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(140% 100% at 15% 50%, color-mix(in srgb, var(--proj-color) 12%, transparent), transparent 62%)`,
          opacity: 0,
        }}
      />

      <button
        onClick={() => setActiveProject(project.id)}
        className="relative z-10 flex w-full flex-col gap-4 py-10 text-left md:flex-row md:items-center md:justify-between md:py-14"
        ref={rowRef as never}
      >
        <div className="flex items-baseline gap-5 md:gap-8">
          <span className="font-mono-tech text-xs text-paper-dim">{project.index}</span>
          <h3 className="font-display text-[13vw] leading-none text-paper transition-colors duration-500 group-hover:text-[var(--proj-color)] md:text-[5vw]">
            {project.title}
          </h3>
        </div>
        <div className="flex items-center gap-6 pl-14 md:pl-0">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-paper-dim">
            {project.category}
          </span>
          <span className="font-mono-tech text-xs text-paper-dim">{project.year}</span>
        </div>
      </button>

      {/* hover reveal panel: abstract color field standing in for imagery */}
      <div
        ref={panelRef}
        className="pointer-events-none absolute right-6 top-1/2 z-0 hidden h-44 w-72 -translate-y-1/2 scale-[0.85] rounded-sm opacity-0 md:block lg:right-24 lg:h-52 lg:w-80"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${project.color}55, transparent 70%), linear-gradient(160deg, ${project.color}22, transparent)`,
          border: `1px solid ${project.color}44`,
        }}
      >
        <div className="flex h-full w-full items-end p-4">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em]" style={{ color: project.color }}>
            {project.stack[0]} / {project.stack[1]}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top bottom",
      end: "top 15%",
      scrub: true,
      onUpdate: (self) => transitionSignal.set(self.progress),
      onLeaveBack: () => transitionSignal.set(0),
    });
    return () => trigger.kill();
  }, []);

  return (
    <section id="work" ref={sectionRef} className="relative px-6 py-28 md:px-10 md:py-40">
      {/* Lets the fixed WebGL core show through as a dissolving field behind
          the list — this section is the Hero's continuation, not a new page,
          so it deliberately has no opaque backdrop of its own. The scrim
          below keeps the text readable without hiding the world behind it. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, var(--color-void) 0%, color-mix(in srgb, var(--color-void) 78%, transparent) 22%, color-mix(in srgb, var(--color-void) 78%, transparent) 78%, var(--color-void) 100%)",
        }}
        aria-hidden
      />

      <div className="relative">
        <ChapterMark index="02" label="Work" />
        <SplitText
          as="h2"
          by="word"
          className="mt-8 max-w-3xl font-display text-3xl leading-[1.1] text-paper md:text-5xl"
        >
          Selected systems and products, built end to end.
        </SplitText>

        <div className="mt-20">
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
