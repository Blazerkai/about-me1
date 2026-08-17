import ChapterMark from "@/components/ui/ChapterMark";
import SkillsConstellation from "./SkillsConstellation";

export default function Skills() {
  return (
    <section id="skills" className="relative px-6 py-28 md:px-10 md:py-40">
      <ChapterMark index="04" label="Skills" />
      <p className="mt-8 max-w-xl font-body text-paper-dim">
        A working map, not a scorecard.{" "}
        <span className="pointer-fine-only">
          Move your cursor through it — nearby tools tend to get used together.
        </span>
        <span className="pointer-coarse-only">
          Touch and drag through it — nearby tools tend to get used together.
        </span>
      </p>
      <div className="mt-16">
        <SkillsConstellation />
      </div>
    </section>
  );
}
