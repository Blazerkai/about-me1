type Props = {
  index: string;
  label: string;
  className?: string;
};

export default function ChapterMark({ index, label, className }: Props) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <span className="font-mono-tech text-[11px] text-signal">{index}</span>
      <span className="h-px w-8 bg-line-strong" />
      <span className="font-mono-tech text-[11px] uppercase tracking-[0.35em] text-paper-dim">
        {label}
      </span>
    </div>
  );
}
