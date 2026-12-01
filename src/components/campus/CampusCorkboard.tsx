"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, Pin } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { CampusEvent, CampusStory } from "@/types/editorial";

interface CampusZone {
  id: "all" | CampusStory["zoneId"];
  code: string;
  name: string;
  vibe: string;
  hours: string;
  cx: number;
  cy: number;
}

const ZONES: CampusZone[] = [
  {
    id: "all",
    code: "ALL ZONES",
    name: "Entire ECE Campus & Hostels",
    vibe: "Every campus life story, department diary, and hostel memory.",
    hours: "24/7 Campus Pulse",
    cx: 180,
    cy: 90,
  },
  {
    id: "floor2",
    code: "FL-02 // BENCH 4",
    name: "Analog & VLSI Lab Corridor",
    vibe: "Late-night oscilloscope locks, 555 timers, and chai runs past 1 AM.",
    hours: "Peak: 22:00 – 02:30",
    cx: 95,
    cy: 75,
  },
  {
    id: "department",
    code: "DEPT // LAB 2",
    name: "Department Open-Bench & Studios",
    vibe: "Friday breadboard jams, mentor tables, and peer circuit debugging.",
    hours: "Fridays 17:30+",
    cx: 180,
    cy: 80,
  },
  {
    id: "whiteboard",
    code: "RM-104 // BOARD",
    name: "Seminar Whiteboard & Culture",
    vibe: "Synthesis haikus, circuit doodles, and anonymous bench wisdom.",
    hours: "Always scribbled",
    cx: 265,
    cy: 65,
  },
  {
    id: "canteen",
    code: "ARCHES // CHAI",
    name: "ECE Walkway & Canteen Tables",
    vibe: "Napkin schematics, morning golden hour, and cross-batch banter.",
    hours: "07:45 – 21:00",
    cx: 185,
    cy: 135,
  },
];

export function CampusCorkboard({
  stories,
  events,
}: {
  stories: CampusStory[];
  events: CampusEvent[];
}) {
  const [zoneId, setZoneId] = useState<CampusZone["id"]>("all");
  const activeZone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];

  const filteredStories =
    zoneId === "all" ? stories : stories.filter((s) => s.zoneId === zoneId);

  const leadStory = filteredStories[0];
  const pinnedNotes = filteredStories.slice(1);

  return (
    <div className="space-y-12">
      {/* Interactive ECE Block Schematic Selector */}
      <section className="grid gap-6 border-2 border-ink bg-[#F2E2CF] p-5 shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12 lg:p-7">
        <div className="space-y-4 lg:col-span-7">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-teal">
            INTERACTIVE CAMPUS SCHEMATIC // SELECT A HOTSPOT
          </p>
          <h2 className="font-serif text-3xl text-ink">{activeZone.name}</h2>
          <p className="text-sm leading-relaxed text-ink/90">{activeZone.vibe}</p>
          <p className="inline-block border border-ink bg-mustard px-2.5 py-1 font-mono text-[11px] font-bold text-ink">
            ACTIVITY WINDOW: {activeZone.hours}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setZoneId(zone.id)}
                className={`relative border-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                  zone.id === zoneId
                    ? "border-ink text-theme-primary-fg shadow-[2px_2px_0_#2A1B18]"
                    : "border-ink bg-warm-white text-ink hover:bg-mustard/40"
                }`}
              >
                {zone.id === zoneId && (
                  <motion.span
                    layoutId="campus-zone-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 bg-theme-primary"
                  />
                )}
                <span className="relative z-10">{zone.code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Blueprint Mini-Map */}
        <div className="border-2 border-ink bg-[#1D1210] p-4 text-paper lg:col-span-5">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-mustard">
            <span>ECE BLOCK MAP</span>
            <span>{activeZone.code}</span>
          </div>
          <svg viewBox="0 0 360 175" className="w-full" role="img" aria-label="ECE Block hotspot map">
            <rect x="10" y="10" width="340" height="155" fill="#2A1B18" stroke="#765F55" strokeWidth="1.5" />
            <path d="M10 60 H350 M10 115 H350 M120 10 V165 M240 10 V165" stroke="#765F55" strokeWidth="0.8" strokeDasharray="4 4" />
            <text x="20" y="28" fill="#D9BFAE" fontSize="9" fontFamily="monospace">LAB 2 · BENCH 4</text>
            <text x="250" y="28" fill="#D9BFAE" fontSize="9" fontFamily="monospace">RM 104 · BOARD</text>
            <text x="135" y="154" fill="#D9BFAE" fontSize="9" fontFamily="monospace">ECE ARCHES</text>

            {ZONES.filter((z) => z.id !== "all").map((z) => {
              const isSelected = z.id === zoneId || zoneId === "all";
              return (
                <g
                  key={z.id}
                  onClick={() => setZoneId(z.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={z.cx}
                    cy={z.cy}
                    r={isSelected ? 16 : 11}
                    fill={z.id === zoneId ? "#E5A93C" : "#1E6F68"}
                    opacity={isSelected ? 0.38 : 0.22}
                  />
                  <circle
                    cx={z.cx}
                    cy={z.cy}
                    r={7}
                    fill={z.id === zoneId ? "#E5A93C" : "#FFF4E6"}
                    stroke="#2A1B18"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Corkboard Scrapbook Spread (Standalone Campus Stories — No Issue Connections) */}
      <section className="halftone-bg border-2 border-ink bg-paper-deep/75 p-5 shadow-[6px_6px_0_#2A1B18] sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-teal">
            CAMPUS LIFE &amp; DEPARTMENT STORIES ({filteredStories.length})
          </span>
          <span className="font-mono text-[11px] text-muted">
            STANDALONE CAMPUS CHRONICLES · CLICK READ FULL STORY
          </span>
        </div>

        <AnimatePresence mode="wait">
          {filteredStories.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="border-2 border-dashed border-ink bg-warm-white p-10 text-center"
            >
              <p className="font-mono text-xs uppercase text-muted">
                No campus life stories published in the backend yet.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={zoneId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE_RETRO }}
              className="grid gap-8 lg:grid-cols-12"
            >
          {/* Newspaper-style Lead Clipping */}
          {leadStory && (
            <article className="relative border-2 border-ink bg-warm-white p-6 shadow-[6px_6px_0_#2A1B18] lg:col-span-7">
              <div
                aria-hidden="true"
                className="absolute -top-3 left-6 flex h-7 w-7 items-center justify-center border-2 border-ink bg-teal text-warm-white shadow-sm"
              >
                <Pin className="h-3.5 w-3.5" />
              </div>

              <div className="mt-2 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2">
                  <span className="bg-cobalt px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-warm-white">
                    {leadStory.category}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {leadStory.publishedDate} · {leadStory.readingTime}
                  </span>
                </div>

                <h3 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
                  <Link href={`/campus/${leadStory.slug}`} className="hover:text-teal">
                    {leadStory.title}
                  </Link>
                </h3>

                <div className="overflow-hidden border border-ink bg-paper">
                  <Image
                    src={leadStory.heroImage}
                    alt={leadStory.heroAlt}
                    width={800}
                    height={500}
                    unoptimized
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>

                <p className="drop-cap text-sm leading-relaxed text-ink sm:columns-2 sm:gap-6 sm:text-base">
                  {leadStory.body[0] || leadStory.dek}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 font-mono text-xs">
                  <span className="text-muted">By {leadStory.authorName}</span>
                  <Link
                    href={`/campus/${leadStory.slug}`}
                    className="inline-flex items-center gap-1.5 border-2 border-ink bg-theme-primary px-4 py-2 font-bold uppercase text-theme-primary-fg shadow-[2px_2px_0_#2A1B18] transition hover:bg-theme-primary-dark"
                  >
                    Read Full Story <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Taped Sticky Memos Stack */}
          <div className="space-y-6 lg:col-span-5">
            {pinnedNotes.map((note, idx) => {
              const cardBg =
                idx % 3 === 0
                  ? "bg-[#FDF1D6] -rotate-1"
                  : idx % 3 === 1
                    ? "bg-[#E6F2EE] rotate-1"
                    : "bg-warm-white -rotate-1";
              const tapeBg =
                idx % 3 === 0
                  ? "bg-orange/65"
                  : idx % 3 === 1
                    ? "bg-teal/45"
                    : "bg-mustard/70";
              return (
                <article
                  key={note.slug}
                  className={`relative border-2 border-ink p-5 shadow-[4px_5px_0_#2A1B18] transition hover:rotate-0 ${cardBg}`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute -top-2.5 right-6 h-5 w-16 rotate-3 border border-ink/40 ${tapeBg}`}
                  />

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-teal">
                      <span>{note.category}</span>
                      <span className="text-muted">{note.readingTime}</span>
                    </div>
                    <h3 className="font-serif text-2xl leading-snug text-ink">
                      <Link href={`/campus/${note.slug}`} className="hover:text-teal">
                        {note.title}
                      </Link>
                    </h3>
                    <p className="text-xs leading-relaxed text-muted">{note.dek}</p>
                    {note.pullQuote && (
                      <p className="border-l-2 border-teal pl-2.5 font-serif text-sm italic text-ink">
                        &ldquo;{note.pullQuote}&rdquo;
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3 font-mono text-[11px]">
                      <span className="text-muted">{note.authorName}</span>
                      <Link
                        href={`/campus/${note.slug}`}
                        className="inline-flex items-center gap-1 border border-ink bg-theme-secondary px-3 py-1 font-bold uppercase text-theme-secondary-fg hover:bg-theme-primary hover:text-theme-primary-fg"
                      >
                        Read Full Story <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Perforated Event Ticket Stubs */}
            <div className="border-2 border-dashed border-ink bg-ink p-5 text-paper">
              <div className="flex items-center justify-between border-b border-muted/40 pb-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-mustard">
                  UPCOMING STUBS
                </span>
                <Link
                  href="/events"
                  className="font-mono text-[10px] uppercase text-paper-deep hover:text-mustard"
                >
                  All Events →
                </Link>
              </div>
              <ul className="mt-3 space-y-3">
                {events.slice(0, 2).map((ev) => (
                  <li key={ev.id} className="border-l-2 border-teal pl-3">
                    <p className="font-serif text-base text-paper">{ev.title}</p>
                    <p className="mt-0.5 flex flex-wrap gap-3 font-mono text-[10px] text-paper-deep/80">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-mustard" />
                        {ev.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-mustard" />
                        {ev.location}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
