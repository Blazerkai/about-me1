import ChapterMark from "@/components/ui/ChapterMark";
import FadeIn from "@/components/ui/FadeIn";
import { profile } from "@/lib/content";

const facts = [
  { label: "Focus", value: "Systems + interaction design" },
  { label: "Currently", value: "Full-stack & creative engineering" },
  { label: "Interests", value: "Shaders, distributed systems, type" },
  { label: "Tools", value: "TypeScript, React, Three.js, Go" },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative flex min-h-[90vh] flex-col justify-center overflow-hidden px-6 py-28 md:px-10"
    >
      <span
        className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 select-none font-display text-[46vw] leading-none text-paper opacity-[0.03] md:text-[26vw]"
        aria-hidden
      >
        05
      </span>

      <ChapterMark index="05" label="About" className="relative" />

      <div className="relative mt-12 grid grid-cols-1 gap-16 md:grid-cols-12">
        <div className="md:col-span-7">
          <FadeIn>
            <p className="font-display text-2xl leading-[1.35] text-paper md:text-4xl">
              {profile.summary}
            </p>
          </FadeIn>
        </div>

        <div className="flex flex-col gap-8 md:col-span-4 md:col-start-9">
          {facts.map((fact, i) => (
            <FadeIn key={fact.label} delay={0.08 * i} className="border-t border-line pt-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
                {fact.label}
              </span>
              <p className="mt-2 font-body text-paper">{fact.value}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
