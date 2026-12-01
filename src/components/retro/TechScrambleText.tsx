"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

interface TechScrambleTextProps {
  text: string;
  className?: string;
  prefix?: string;
}

const GLYPHS = "01ΔλΩΣμ#@%&*+";

function subscribeReduced(cb: () => void) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

export function TechScrambleText({
  text,
  className = "",
  prefix,
}: TechScrambleTextProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [rendered, setRendered] = useState(text);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reducedMotion || cycle === 0) return;

    let frame = 0;
    const totalFrames = Math.max(12, text.length);
    const id = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < revealed) return ch;
          return GLYPHS[(i + frame) % GLYPHS.length];
        })
        .join("");
      setRendered(next);
      if (frame >= totalFrames) {
        window.clearInterval(id);
        setRendered(text);
      }
    }, 28);

    return () => window.clearInterval(id);
  }, [cycle, reducedMotion, text]);

  return (
    <span
      onMouseEnter={() => setCycle((c) => c + 1)}
      className={`inline-flex items-center gap-2 font-mono ${className}`}
    >
      {prefix && <span className="text-orange">{prefix}</span>}
      <span>{reducedMotion ? text : rendered}</span>
      <span
        aria-hidden="true"
        className="inline-block h-[1em] w-[0.55em] bg-orange animate-cursor-blink"
      />
    </span>
  );
}
