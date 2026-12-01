"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { PersonProfile } from "@/types/editorial";

const CATEGORIES = [
  "All",
  "Faculty",
  "Alumni",
  "ECE-RNC Member",
  "Student",
] as const;

const CATEGORY_BADGE: Record<PersonProfile["category"], string> = {
  Faculty: "bg-cobalt text-warm-white",
  Alumni: "bg-mustard text-ink",
  "ECE-RNC Member": "bg-red text-warm-white",
  Student: "bg-teal text-warm-white",
};

export function PeopleDirectory({ profiles }: { profiles: PersonProfile[] }) {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");

  const filtered =
    selectedCategory === "All"
      ? profiles
      : profiles.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 border-b border-ink pb-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`relative border-2 px-4 py-1.5 font-mono text-xs font-bold uppercase transition ${
              selectedCategory === cat
                ? "border-ink text-theme-primary-fg shadow-[2px_2px_0_#2A1B18]"
                : "border-rule bg-warm-white text-ink hover:border-ink"
            }`}
          >
            {selectedCategory === cat && (
              <motion.span
                layoutId="people-filter-pill"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="absolute inset-0 bg-theme-primary"
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        ))}
      </div>

      {/* Exposed Swiss/Editorial Directory Grid */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
          <p className="font-mono text-xs uppercase text-muted">
            No people profiles published in the backend yet.
          </p>
        </div>
      ) : (
        <div className="grid border-2 border-ink bg-ink gap-[2px] md:grid-cols-2">
        {filtered.map((person, index) => (
          <motion.article
            key={person.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: Math.min(index * 0.04, 0.24), ease: EASE_RETRO }}
            className="flex flex-col justify-between bg-warm-white p-6 transition hover:bg-paper"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
                <div className="flex items-center gap-4">
                  {person.photoUrl ? (
                    <Image
                      src={person.photoUrl}
                      alt={person.name}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 shrink-0 border-2 border-ink object-cover shadow-[2px_2px_0_#2A1B18]"
                    />
                  ) : (
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center border-2 border-ink font-mono text-base font-bold text-warm-white shadow-[2px_2px_0_#2A1B18]"
                      style={{ backgroundColor: person.avatarColor }}
                    >
                      {person.initials}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`border border-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${CATEGORY_BADGE[person.category]}`}
                      >
                        {String(index + 1).padStart(2, "0")} {"//"} {person.category}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl text-ink">{person.name}</h2>
                    <p className="text-xs font-medium text-muted">{person.role}</p>
                  </div>
                </div>
                {person.consentVerified && (
                  <span className="inline-flex items-center gap-1 border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] text-muted">
                    <CheckCircle2 className="h-3 w-3 text-red" />
                    Verified
                  </span>
                )}
              </div>

              <p className="font-mono text-xs text-muted">{person.batchOrLab}</p>
              <p className="text-sm leading-relaxed text-ink">{person.bio}</p>

              {person.works && person.works.length > 0 && (
                <div className="border-l-2 border-ink bg-paper-deep/55 p-3.5">
                  <p className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-red">
                    <Sparkles className="h-3 w-3" />
                    Works, Research &amp; Roles
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink">
                    {person.works.map((w) => (
                      <li key={w} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-orange" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <blockquote className="border-l-4 border-orange bg-paper px-4 py-3 font-serif text-base italic text-ink">
                &ldquo;{person.quote}&rdquo;
              </blockquote>
            </div>
          </motion.article>
        ))}
        </div>
      )}
    </div>
  );
}
