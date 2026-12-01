"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

export function BlueprintDraftingFrame({
  children,
  label = "NITR-ECE // BOARD REV 2.6",
}: {
  children: ReactNode;
  label?: string;
}) {
  const [coords, setCoords] = useState({ x: 120, y: 48 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    });
  };

  return (
    <div onMouseMove={onMove} className="relative border-b-2 border-ink bg-paper">
      {/* Top Blueprint Ruler Bar */}
      <div className="border-b border-ink/30 bg-paper-deep/80 px-4 py-1.5 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          <span>{label}</span>
          <span className="hidden sm:inline">22.2530° N · 84.9012° E // ROURKELA</span>
          <span className="text-red">
            CURSOR X:{String(coords.x).padStart(4, "0")} · Y:{String(coords.y).padStart(3, "0")}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}
