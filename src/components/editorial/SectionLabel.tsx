import Link from "next/link";

interface SectionLabelProps {
  text: string;
  href?: string;
  tone?: "red" | "orange" | "teal" | "mustard" | "cobalt" | "plum" | "ink";
}

const TONE_MAP: Record<NonNullable<SectionLabelProps["tone"]>, string> = {
  red: "bg-red text-warm-white",
  orange: "bg-orange text-ink",
  teal: "bg-teal text-warm-white",
  mustard: "bg-mustard text-ink",
  cobalt: "bg-cobalt text-warm-white",
  plum: "bg-plum text-warm-white",
  ink: "bg-ink text-paper",
};

export function SectionLabel({ text, href, tone = "red" }: SectionLabelProps) {
  const badge = (
    <span
      className={`inline-block border border-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${TONE_MAP[tone]}`}
    >
      {text}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block transition hover:opacity-90">
        {badge}
      </Link>
    );
  }
  return badge;
}
