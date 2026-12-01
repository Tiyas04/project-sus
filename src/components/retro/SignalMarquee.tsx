"use client";

interface SignalMarqueeProps {
  items: string[];
  variant?: "dark" | "orange" | "tape" | "teal";
  reverse?: boolean;
}

const RETRO_DOTS = ["bg-orange", "bg-mustard", "bg-teal", "bg-cobalt", "bg-red"];

export function SignalMarquee({
  items,
  variant = "dark",
  reverse = false,
}: SignalMarqueeProps) {
  const repeated = [...items, ...items, ...items, ...items];

  const barClasses =
    variant === "orange"
      ? "border-y-2 border-ink bg-mustard text-ink"
      : variant === "teal"
        ? "border-y-2 border-ink bg-teal text-warm-white"
        : variant === "tape"
          ? "border-y-2 border-ink bg-paper-deep text-ink"
          : "border-y-2 border-ink bg-ink text-paper";

  return (
    <div
      className={`group relative overflow-hidden py-2.5 select-none ${barClasses}`}
      aria-label="ECE-RNC news and signal ticker"
    >
      <div
        className={`flex w-max items-center gap-6 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.16em] ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        } group-hover:[animation-play-state:paused]`}
      >
        {repeated.map((item, idx) => {
          const dotColor =
            variant === "dark"
              ? RETRO_DOTS[idx % RETRO_DOTS.length]
              : variant === "orange"
                ? "bg-ink"
                : variant === "teal"
                  ? "bg-mustard"
                  : RETRO_DOTS[idx % RETRO_DOTS.length];
          return (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-4">
              <span className={`inline-block h-2.5 w-2.5 rotate-45 border border-ink/40 ${dotColor}`} />
              <span>{item}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
