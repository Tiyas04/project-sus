"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, FileText } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { IssueEdition } from "@/types/editorial";

interface SpreadPage {
  label: string;
  title: string;
  body: string;
  highlight: string;
  accent: string;
}

export function NewsletterFlipBook({ issue }: { issue: IssueEdition }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const spreads: SpreadPage[] = [
    {
      label: "COVER // PAGE 01",
      title: issue.title,
      body: issue.subtitle,
      highlight: `${issue.issueNumber} · ${issue.seasonLabel} · ${issue.publishedDate}`,
      accent: "cover",
    },
    {
      label: "EDITOR'S DESK // PAGE 02",
      title: "From the ECE-RNC Desk",
      body: issue.editorsNote,
      highlight: issue.editorName,
      accent: "desk",
    },
    {
      label: "CONTENTS // PAGE 03",
      title: "Inside This Newsletter Edition",
      body: issue.highlights.join(" • "),
      highlight: "Retro Editorial Print-Style Layout",
      accent: "toc",
    },
    {
      label: "PDF EDITION // PAGE 04",
      title: "Read Full Edition Online or Offline",
      body: "Open the embedded full-page PDF reader or download the complete edition for offline campus reading.",
      highlight: `${issue.pageCount} Designed Pages · Free Access`,
      accent: "back",
    },
  ];

  const current = spreads[pageIndex];

  const turnPage = (next: number) => {
    const dir = next >= pageIndex ? 1 : -1;
    const bounded = (next + spreads.length) % spreads.length;
    setDirection(dir);
    setPageIndex(bounded);
  };

  return (
    <div className="border-2 border-ink bg-warm-white shadow-[6px_6px_0_#2A1B18]">
      <div className="retro-spectrum-bar h-1.5 w-full border-b border-ink" aria-hidden="true" />
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal">
              Interactive Spread Preview · Ec-ho Pulse
            </p>
            <h3 className="font-serif text-2xl text-ink">
              Flip Through {issue.issueNumber}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => turnPage(pageIndex - 1)}
              className="inline-flex h-8 w-8 items-center justify-center border border-ink bg-mustard text-ink transition hover:bg-orange"
              aria-label="Previous newsletter page"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>
            <span className="font-mono text-xs font-bold text-ink">
              0{pageIndex + 1} / 0{spreads.length}
            </span>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => turnPage(pageIndex + 1)}
              className="inline-flex h-8 w-8 items-center justify-center border border-ink bg-mustard text-ink transition hover:bg-orange"
              aria-label="Next newsletter page"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        <div className="mt-5 overflow-hidden border-2 border-ink bg-paper [perspective:1400px]">
          <div className="grid sm:grid-cols-12">
            <div className="relative border-b-2 border-ink bg-ink p-5 text-paper sm:col-span-5 sm:border-r-2 sm:border-b-0">
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-orange">
                  <span>EC-HO PULSE</span>
                  <span>{issue.volume}</span>
                </div>
                <motion.div
                  whileHover={{ rotateY: -6, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <Image
                    src={issue.coverImage}
                    alt={issue.title}
                    width={600}
                    height={800}
                    unoptimized
                    className="mx-auto aspect-[3/4] w-full max-w-[200px] border border-paper/40 object-cover shadow-md"
                  />
                </motion.div>
                <p className="font-mono text-[10px] text-paper-deep">
                  PUBLISHED BY ECE-RNC · NIT ROURKELA
                </p>
              </div>
            </div>

            <div className="relative flex min-h-[300px] flex-col justify-between p-6 sm:col-span-7 sm:p-8">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={pageIndex}
                  custom={direction}
                  initial={{ opacity: 0, x: direction > 0 ? 28 : -28, rotateY: direction > 0 ? -8 : 8 }}
                  animate={{ opacity: 1, x: 0, rotateY: 0 }}
                  exit={{ opacity: 0, x: direction > 0 ? -24 : 24, rotateY: direction > 0 ? 8 : -8 }}
                  transition={{ duration: 0.28, ease: EASE_RETRO }}
                  className="space-y-4"
                >
                  <span className="inline-block border border-ink bg-orange px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                    {current.label}
                  </span>
                  <h4 className="font-serif text-3xl leading-tight text-ink">
                    {current.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-ink/90 sm:text-base">
                    {current.body}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 space-y-4 border-t border-rule pt-4">
                <p className="font-mono text-xs font-semibold text-theme-primary">
                  {current.highlight}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/newsletter/${issue.slug}#pdf-reader`}
                    className="inline-flex items-center gap-1.5 border-2 border-ink bg-theme-primary px-4 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg shadow-[2px_2px_0_#2A1B18] hover:bg-theme-primary-dark"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Open PDF Reader
                  </Link>
                  <a
                    href={issue.pdfUrl}
                    download
                    className="inline-flex items-center gap-1.5 border-2 border-ink bg-warm-white px-4 py-2 font-mono text-xs font-bold uppercase text-ink hover:bg-paper-deep"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => turnPage(pageIndex + 1)}
                    className="ml-auto font-mono text-xs font-bold uppercase text-theme-primary underline-offset-4 hover:underline"
                  >
                    Turn Page →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {spreads.map((sp, i) => (
            <button
              key={sp.label}
              type="button"
              onClick={() => turnPage(i)}
              className={`relative border px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                i === pageIndex
                  ? "border-ink text-warm-white"
                  : "border-rule bg-paper text-muted hover:border-ink hover:text-ink"
              }`}
            >
              {i === pageIndex && (
                <motion.span
                  layoutId="flipbook-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-0 bg-cobalt"
                />
              )}
              <span className="relative z-10">{sp.label.split("//")[0].trim()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
