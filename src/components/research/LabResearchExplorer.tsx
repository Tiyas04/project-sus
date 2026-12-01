"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Cpu, FlaskConical } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { DepartmentLab, PersonProfile, Story } from "@/types/editorial";

interface LabResearchExplorerProps {
  labs: DepartmentLab[];
  faculty: PersonProfile[];
  labStories: Story[];
}

const LAB_ACCENTS: Record<string, { bar: string; badge: string }> = {
  "lab-vlsi": { bar: "bg-red", badge: "bg-red text-warm-white" },
  "lab-rf": { bar: "bg-teal", badge: "bg-teal text-warm-white" },
  "lab-sip": { bar: "bg-cobalt", badge: "bg-cobalt text-warm-white" },
  "lab-emb": { bar: "bg-olive", badge: "bg-olive text-warm-white" },
};

export function LabResearchExplorer({
  labs,
  faculty,
  labStories,
}: LabResearchExplorerProps) {
  const [activeLabId, setActiveLabId] = useState<string>("all");

  const visibleLabs =
    activeLabId === "all" ? labs : labs.filter((l) => l.id === activeLabId);

  const visibleStories =
    activeLabId === "all"
      ? labStories
      : labStories.filter((s) => s.labId === activeLabId);

  return (
    <div className="space-y-14">
      {/* Lab Selector Console */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink pb-4">
          <h2 className="font-serif text-3xl text-ink">
            Department Laboratories &amp; Equipment
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveLabId("all")}
              className={`relative border px-3 py-1 font-mono text-[11px] font-bold uppercase transition ${
                activeLabId === "all"
                  ? "border-ink text-orange"
                  : "border-rule bg-warm-white text-ink hover:border-ink"
              }`}
            >
              {activeLabId === "all" && (
                <motion.span
                  layoutId="lab-filter-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-ink"
                />
              )}
              <span className="relative z-10">All Labs ({labs.length})</span>
            </button>
            {labs.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => setActiveLabId(lab.id)}
                className={`relative border px-3 py-1 font-mono text-[11px] font-bold uppercase transition ${
                  activeLabId === lab.id
                    ? "border-ink text-warm-white"
                    : "border-rule bg-warm-white text-ink hover:border-ink"
                }`}
              >
                {activeLabId === lab.id && (
                  <motion.span
                    layoutId="lab-filter-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 bg-red"
                  />
                )}
                <span className="relative z-10">{lab.code.split("//")[0].trim()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Exposed Hairline Lab Matrix */}
        <div className="grid border-2 border-ink bg-ink gap-[2px] md:grid-cols-2">
          {visibleLabs.map((lab, idx) => {
            const accent = LAB_ACCENTS[lab.id] ?? {
              bar: "bg-red",
              badge: "bg-red text-warm-white",
            };
            return (
              <motion.article
                key={lab.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05, ease: EASE_RETRO }}
                className="flex flex-col justify-between bg-warm-white"
              >
                <div>
                  <div className={`h-2 w-full border-b border-ink ${accent.bar}`} />
                  <div className="space-y-3 p-6 pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 border border-ink px-2.5 py-0.5 font-mono text-[11px] font-bold ${accent.badge}`}
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        {lab.code}
                      </span>
                      <span className="font-mono text-xs text-muted">{lab.leadFaculty}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-ink">{lab.name}</h3>
                    <p className="text-sm leading-relaxed text-muted">{lab.summary}</p>
                    <p className="border-l-2 border-ink bg-paper p-3 font-mono text-xs text-ink">
                      <strong className="text-red">RECENT OUTPUT: </strong>
                      {lab.recentWork}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-rule px-6 py-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                    Lab Stack &amp; Instruments
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {lab.equipment.map((eq) => (
                      <span
                        key={eq}
                        className="inline-flex items-center gap-1 border border-ink bg-paper-deep px-2 py-0.5 font-mono text-[11px] text-ink"
                      >
                        <Cpu className="h-3 w-3 text-teal" />
                        {eq}
                      </span>
                    ))}
                    {lab.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="border border-rule bg-warm-white px-2 py-0.5 font-mono text-[11px] text-muted"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Faculty & Selected Research Works */}
      <section className="border-2 border-ink bg-paper-deep p-6 shadow-[6px_6px_0_#2A1B18] sm:p-8">
        <div className="mb-5 border-b border-ink pb-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-red">
            FACULTY DIRECTORY // RESEARCH PORTFOLIOS
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink">
            Faculty &amp; Selected Research Works
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {faculty.map((f) => (
            <div key={f.id} className="border-2 border-ink bg-warm-white p-5">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink font-mono text-xs font-bold text-warm-white"
                  style={{ backgroundColor: f.avatarColor }}
                >
                  {f.initials}
                </div>
                <div>
                  <p className="font-serif text-xl text-ink">{f.name}</p>
                  <p className="font-mono text-[10px] uppercase text-red">{f.role}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{f.bio}</p>
              {f.works && (
                <ul className="mt-3 space-y-1.5 border-t border-rule pt-3 font-mono text-[11px] text-ink">
                  {f.works.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Lab-Research-Only Stories */}
      <section className="space-y-6">
        <div className="border-b border-ink pb-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-red">
            LAB-ONLY RESEARCH BRIEFS ({visibleStories.length})
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink">
            Research Dispatches from ECE Labs
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {visibleStories.map((story) => (
            <article
              key={story.slug}
              className="group flex flex-col justify-between border-2 border-ink bg-warm-white shadow-[4px_4px_0_#2A1B18] transition hover:-translate-y-0.5"
            >
              <div>
                <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink bg-paper-deep">
                  <Image
                    src={story.heroImage}
                    alt={story.heroAlt}
                    width={800}
                    height={500}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 border border-ink bg-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-orange">
                    LAB RESEARCH
                  </span>
                </div>
                <div className="space-y-2.5 p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase text-red">
                    {story.authorRole}
                  </p>
                  <h3 className="font-serif text-2xl leading-snug text-ink group-hover:text-red">
                    <Link href={`/stories/${story.slug}`}>{story.title}</Link>
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">{story.dek}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-rule px-5 py-3 font-mono text-xs">
                <span className="text-muted">{story.authorName}</span>
                <Link
                  href={`/stories/${story.slug}`}
                  className="inline-flex items-center gap-1 font-bold uppercase text-red hover:underline"
                >
                  Read Lab Brief <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
