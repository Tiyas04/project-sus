"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  Layers,
  MapPin,
  X,
} from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import type { GalleryItem } from "@/types/editorial";

const TILT_ANGLES = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1", "rotate-1"];
const TAPE_COLORS = [
  "bg-orange/60",
  "bg-teal/45",
  "bg-mustard/70",
  "bg-cobalt/35",
  "bg-red/40",
  "bg-olive/45",
];

function SprocketRow() {
  return (
    <div className="flex items-center justify-between gap-2 overflow-hidden px-3 py-1.5" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, idx) => (
        <span
          key={idx}
          className="h-2.5 w-4 shrink-0 border border-muted/50 bg-[#0D0807]"
        />
      ))}
    </div>
  );
}

export function GalleryLightboxGrid({ items }: { items: GalleryItem[] }) {
  const [viewMode, setViewMode] = useState<"contact" | "polaroid">("contact");
  const [category, setCategory] = useState<string>("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered =
    category === "All" ? items : items.filter((i) => i.category === category);

  const selected = selectedIndex !== null ? filtered[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev + 1) % filtered.length,
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex, filtered.length]);

  return (
    <div className="space-y-8">
      {/* Control Bar: View Mode + Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink py-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSelectedIndex(null);
              }}
              className={`border px-3 py-1 font-mono text-[11px] font-bold uppercase transition ${
                category === cat
                  ? "border-ink bg-red text-warm-white shadow-[2px_2px_0_#2A1B18]"
                  : "border-rule bg-warm-white text-ink hover:border-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="inline-flex border-2 border-ink bg-warm-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("contact")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
              viewMode === "contact" ? "bg-ink text-orange" : "text-ink hover:bg-paper"
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            35mm Contact Sheet
          </button>
          <button
            type="button"
            onClick={() => setViewMode("polaroid")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
              viewMode === "polaroid" ? "bg-ink text-orange" : "text-ink hover:bg-paper"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Polaroid Desk
          </button>
        </div>
      </div>

      {/* Mode 1: Darkroom 35mm Contact Sheet */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
          <p className="font-mono text-xs uppercase text-muted">
            No gallery photographs uploaded to the backend yet.
          </p>
        </div>
      ) : viewMode === "contact" ? (
        <div className="border-2 border-ink bg-[#1A110F] text-paper shadow-[8px_8px_0_#B8322A]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-muted/40 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-orange">
            <span>ECE-RNC 400TX · CONTACT SHEET ROLL #02</span>
            <span>NIT ROURKELA DARKROOM ARCHIVE</span>
          </div>

          <SprocketRow />

          <div className="grid gap-6 px-4 py-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <figure key={item.id} className="group space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold text-orange">
                  <span>FRAME {item.frameCode}</span>
                  <span className="text-paper-deep/75">{item.exposure}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="relative block w-full overflow-hidden border-2 border-paper-deep/40 bg-ink text-left transition group-hover:border-orange"
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={800}
                    height={600}
                    unoptimized
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-2 bottom-2 border border-paper bg-ink/90 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-orange opacity-0 transition group-hover:opacity-100">
                    Inspect Slide →
                  </span>
                </button>
                <figcaption className="space-y-0.5">
                  <p className="font-serif text-lg text-paper group-hover:text-orange">
                    {item.title}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-paper-deep/75">
                    {item.location} · {item.photographer}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <SprocketRow />
        </div>
      ) : (
        /* Mode 2: Scattered Taped Polaroid Drafting Mat */
        <div className="halftone-bg border-2 border-ink bg-paper-deep p-6 shadow-[6px_6px_0_#2A1B18] sm:p-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <figure
                key={item.id}
                className={`group relative bg-warm-white p-3.5 pb-6 border-2 border-ink shadow-[5px_6px_0_#2A1B18] transition duration-300 hover:z-10 hover:rotate-0 hover:-translate-y-1.5 ${
                  TILT_ANGLES[idx % TILT_ANGLES.length]
                }`}
              >
                {/* Masking Tape Strip */}
                <div
                  aria-hidden="true"
                  className={`absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2 border border-ink/35 backdrop-blur-xs ${
                    TAPE_COLORS[idx % TAPE_COLORS.length]
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="block w-full text-left"
                >
                  <div className="overflow-hidden border border-ink bg-ink">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      width={800}
                      height={600}
                      unoptimized
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <figcaption className="mt-3.5 space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-red">
                      <span>#{item.frameCode} · {item.category}</span>
                      <span>{item.date}</span>
                    </div>
                    <h3 className="font-serif text-xl text-ink group-hover:text-red">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted">{item.caption}</p>
                    <p className="pt-1 font-mono text-[10px] text-ink">
                      Shot by {item.photographer}
                    </p>
                  </figcaption>
                </button>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Slide Projector Lightbox Modal */}
      <AnimatePresence>
        {selected && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Slide projector: ${selected.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-xs"
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: EASE_RETRO }}
              className="relative w-full max-w-4xl border-2 border-paper bg-[#19100E] text-paper shadow-[8px_8px_0_#E66A2C]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-muted/40 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="border border-orange bg-orange px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                    SLIDE {selected.frameCode} ({selectedIndex + 1}/{filtered.length})
                  </span>
                  <h3 className="font-serif text-xl text-paper">{selected.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex - 1 + filtered.length) % filtered.length)
                    }
                    className="border border-paper/40 bg-ink p-1.5 text-paper hover:border-orange hover:text-orange"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % filtered.length)}
                    className="border border-paper/40 bg-ink p-1.5 text-paper hover:border-orange hover:text-orange"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    className="border border-paper/40 bg-red p-1.5 text-warm-white hover:bg-dark-red"
                    aria-label="Close slide projector"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="bg-[#120C0A] p-4 sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selected.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22, ease: EASE_RETRO }}
                  >
                    <Image
                      src={selected.image}
                      alt={selected.alt}
                      width={800}
                      height={600}
                      unoptimized
                      className="mx-auto max-h-[58vh] w-auto border border-paper/20"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid gap-3 border-t border-muted/40 px-5 py-4 sm:grid-cols-12">
                <p className="text-sm leading-relaxed text-paper-deep sm:col-span-8">
                  {selected.caption}
                </p>
                <div className="space-y-1 font-mono text-[11px] text-orange sm:col-span-4 sm:text-right">
                  <p className="inline-flex items-center gap-1.5 sm:justify-end">
                    <Camera className="h-3.5 w-3.5" />
                    {selected.photographer}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-paper-deep/80 sm:justify-end">
                    <MapPin className="h-3.5 w-3.5" />
                    {selected.location}
                  </p>
                  <p className="text-paper-deep/60">{selected.exposure}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
