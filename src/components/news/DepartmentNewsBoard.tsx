"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bell } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { DepartmentNewsItem } from "@/types/editorial";

const CATEGORIES = [
  "All",
  "Department",
  "Lab Notice",
  "Research",
  "Alumni & Careers",
  "Academic",
] as const;

const NEWS_BADGE: Record<DepartmentNewsItem["category"], string> = {
  "Lab Notice": "bg-teal text-warm-white",
  Research: "bg-cobalt text-warm-white",
  "Alumni & Careers": "bg-mustard text-ink",
  Department: "bg-red text-warm-white",
  Academic: "bg-olive text-warm-white",
};

export function DepartmentNewsBoard({ items }: { items: DepartmentNewsItem[] }) {
  const [selected, setSelected] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered =
    selected === "All" ? items : items.filter((n) => n.category === selected);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 border-b-2 border-ink pb-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`relative border-2 px-3.5 py-1.5 font-mono text-xs font-bold uppercase transition ${
              selected === cat
                ? "border-ink text-mustard shadow-[2px_2px_0_#B8322A]"
                : "border-rule bg-warm-white text-ink hover:border-ink"
            }`}
          >
            {selected === cat && (
              <motion.span
                layoutId="news-filter-pill"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="absolute inset-0 bg-ink"
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
          <p className="font-mono text-xs uppercase text-muted">
            No department news dispatches published in the backend yet.
          </p>
        </div>
      ) : (
        <div className="grid border-2 border-ink bg-ink gap-[2px]">
        {filtered.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.24), ease: EASE_RETRO }}
            className="grid gap-6 bg-warm-white p-6 transition hover:bg-paper lg:grid-cols-12"
          >
            <div className="space-y-2 lg:col-span-3">
              <span
                className={`inline-flex items-center gap-1.5 border border-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${NEWS_BADGE[item.category]}`}
              >
                <Bell className="h-3 w-3" />
                {item.category}
              </span>
              <p className="font-mono text-xs font-bold text-red">{item.code}</p>
              <p className="font-mono text-xs text-muted">
                {item.date} · {item.readTime}
              </p>
            </div>

            <div className="space-y-3 lg:col-span-9">
              <h2 className="font-serif text-2xl leading-snug text-ink sm:text-3xl">
                <Link href={`/news/${item.slug}`} className="hover:text-red">
                  {item.title}
                </Link>
              </h2>
              <p className="text-sm font-medium leading-relaxed text-ink">
                {item.summary}
              </p>
              <p className="border-l-2 border-teal bg-paper-deep/60 p-3 text-sm leading-relaxed text-muted">
                {item.body[0]}
              </p>
              <div className="pt-1">
                <Link
                  href={`/news/${item.slug}`}
                  className="inline-flex items-center gap-1.5 border-2 border-ink bg-red px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white shadow-[2px_2px_0_#2A1B18] transition hover:bg-dark-red"
                >
                  Read Full Article
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.article>
        ))}
        </div>
      )}
    </div>
  );
}
