"use client";

import SplitText from "@/components/ui/SplitText";
import FadeIn from "@/components/ui/FadeIn";
import ChapterMark from "@/components/ui/ChapterMark";
import MagneticButton from "@/components/ui/MagneticButton";
import { links, profile } from "@/lib/content";

const socials = [
  { label: "Email", value: profile.email, href: `mailto:${links.email}` },
  { label: "GitHub", value: "github.com", href: links.github },
  { label: "LinkedIn", value: "linkedin.com", href: links.linkedin },
];

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative flex min-h-[100svh] flex-col justify-between px-6 py-28 md:px-10 md:py-32"
    >
      <ChapterMark index="06" label="Contact" />

      <div className="flex-1 flex flex-col items-start justify-center">
        <SplitText
          as="h2"
          by="char"
          className="max-w-5xl font-display text-[11vw] leading-[0.95] text-paper sm:text-[9vw] md:text-[6.5vw]"
        >
          Let&rsquo;s build something.
        </SplitText>
        <FadeIn delay={0.3}>
          <p className="mt-8 max-w-md font-body text-paper-dim">
            Open to full-stack, platform, and creative-engineering roles and collaborations.
            Reach out — I read everything myself.
          </p>
        </FadeIn>
      </div>

      <div className="flex flex-col gap-8 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4 md:flex-row md:gap-12">
          {socials.map((s) => (
            <MagneticButton
              key={s.label}
              as="a"
              href={s.href}
              cursorLabel={s.label}
              className="group flex flex-col"
            >
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.25em] text-paper-dim">
                {s.label}
              </span>
              <span className="mt-1 font-body text-lg text-paper transition-colors group-hover:text-signal">
                {s.value}
              </span>
            </MagneticButton>
          ))}
        </div>
        <span className="font-mono-tech text-[11px] text-paper-dim">
          © {new Date().getFullYear()} {profile.fullName}. All signals reserved.
        </span>
      </div>
    </section>
  );
}
