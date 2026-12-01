"use client";

import { useEffect, useState } from "react";

export interface TelemetryStripProps {
  facultyCount: number;
  labsCount: number;
  alumniCount: number;
  issuesCount: number;
}

interface TelemetryStat {
  code: string;
  label: string;
  target: number;
  suffix?: string;
  barColor: string;
  textColor: string;
}

export function TelemetryStrip({
  facultyCount,
  labsCount,
  alumniCount,
  issuesCount,
}: TelemetryStripProps) {
  const [progress, setProgress] = useState(0);

  const stats: TelemetryStat[] = [
    {
      code: "FAC-01",
      label: "Faculty & Lab Leads",
      target: facultyCount,
      suffix: "",
      barColor: "bg-red",
      textColor: "text-red",
    },
    {
      code: "LAB-02",
      label: "Active Research Labs",
      target: labsCount,
      suffix: "",
      barColor: "bg-teal",
      textColor: "text-teal",
    },
    {
      code: "ALU-03",
      label: "Alumni Chapters",
      target: alumniCount,
      suffix: "",
      barColor: "bg-cobalt",
      textColor: "text-cobalt",
    },
    {
      code: "ZIN-04",
      label: "Ec-ho Pulse Issues",
      target: issuesCount,
      suffix: " PDF",
      barColor: "bg-mustard",
      textColor: "text-orange",
    },
  ];

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = window.setTimeout(() => setProgress(1), 0);
      return () => window.clearTimeout(id);
    }

    let frame = 0;
    const total = 24;
    const id = window.setInterval(() => {
      frame += 1;
      setProgress(Math.min(1, frame / total));
      if (frame >= total) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => {
        const val = Math.round(stat.target * progress);
        return (
          <div
            key={stat.code}
            className="group relative overflow-hidden border-2 border-ink bg-warm-white shadow-[3px_3px_0_#2A1B18] transition hover:-translate-y-0.5"
          >
            <div className={`h-1.5 w-full border-b border-ink ${stat.barColor}`} />
            <div className="p-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                <span>{stat.code}</span>
                <span className={`inline-block h-2 w-2 ${stat.barColor}`} />
              </div>
              <p className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
                {String(val).padStart(2, "0")}
                <span className={`font-mono text-sm font-bold ${stat.textColor}`}>
                  {stat.suffix}
                </span>
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
