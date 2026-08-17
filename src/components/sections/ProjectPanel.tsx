"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { projects } from "@/lib/content";
import { useUIStore } from "@/lib/store";
import MagneticButton from "@/components/ui/MagneticButton";

export default function ProjectPanel() {
  const activeProject = useUIStore((s) => s.activeProject);
  const setActiveProject = useUIStore((s) => s.setActiveProject);
  const setCursor = useUIStore((s) => s.setCursor);
  const rootRef = useRef<HTMLDivElement>(null);

  const project = projects.find((p) => p.id === activeProject) ?? null;

  useEffect(() => {
    if (!project || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rootRef.current,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.inOut" }
      );
      gsap.fromTo(
        "[data-panel-in]",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.25 }
      );
    }, rootRef);

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  function close() {
    setCursor("default");
    if (!rootRef.current) {
      setActiveProject(null);
      return;
    }
    gsap.to(rootRef.current, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.6,
      ease: "expo.inOut",
      onComplete: () => setActiveProject(null),
    });
  }

  if (!project) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 overflow-y-auto bg-void"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 80% 0%, ${project.color}33, transparent 55%)`,
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl flex-col px-6 py-10 md:px-10 md:py-16">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-xs uppercase tracking-[0.3em] text-paper-dim">
            {project.index} / Case Study
          </span>
          <MagneticButton
            onClick={close}
            cursor="close"
            cursorLabel="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-paper transition-colors hover:border-ember hover:text-ember"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </MagneticButton>
        </div>

        <h2
          data-panel-in
          className="mt-10 font-display text-[15vw] leading-[0.9] text-paper md:text-[7vw]"
        >
          {project.title}
        </h2>

        <div data-panel-in className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
          <Meta label="Role" value={project.role} />
          <Meta label="Year" value={project.year} />
          <Meta label="Category" value={project.category} />
        </div>

        <p data-panel-in className="mt-12 max-w-2xl font-body text-lg leading-relaxed text-paper-dim md:text-xl">
          {project.description}
        </p>

        <div
          data-panel-in
          className="mt-10 max-w-2xl border-l-2 pl-6"
          style={{ borderColor: project.color }}
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
            Outcome
          </span>
          <p className="mt-2 font-display text-xl text-paper md:text-2xl">{project.outcome}</p>
        </div>

        <div data-panel-in className="mt-12 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <span
              key={s}
              className="rounded-full border border-line-strong px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wide text-paper-dim"
            >
              {s}
            </span>
          ))}
        </div>

        <div
          data-panel-in
          className="mt-16 h-56 w-full rounded-sm border md:h-72"
          style={{
            borderColor: `${project.color}44`,
            background: `linear-gradient(140deg, ${project.color}22, transparent 60%), radial-gradient(circle at 20% 80%, ${project.color}33, transparent 60%)`,
          }}
        />
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
        {label}
      </span>
      <p className="mt-1 font-mono-tech text-sm text-paper">{value}</p>
    </div>
  );
}
