import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { getPublicEvents } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";

export const metadata: Metadata = {
  title: "Events & Recaps",
  description: "Workshops, open-bench nights, talks, and ECE-RNC campus event recaps.",
};

export default async function EventsPage() {
  const campusEvents = await getPublicEvents();

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
      <header className="space-y-4 border-b-2 border-ink pb-8">
        <SectionLabel text="Around Campus" />
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Events, Jams & Recaps
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          From Friday analog bench jams to sunrise satellite tracking and zine pitch
          nights—see what&apos;s coming up or catch up on past recaps.
        </p>
      </header>

      {campusEvents.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
          <p className="font-mono text-xs uppercase text-muted">
            No events scheduled in the backend yet.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
        {campusEvents.map((ev) => (
          <article
            key={ev.id}
            className="zine-card grid overflow-hidden md:grid-cols-12"
          >
            <div className="border-b border-ink bg-paper-deep md:col-span-4 md:border-r md:border-b-0">
              <Image
                src={ev.image}
                alt={ev.title}
                width={800}
                height={500}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between space-y-4 p-6 md:col-span-8">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SectionLabel
                    text={ev.status}
                    tone={ev.status === "Upcoming" ? "orange" : "ink"}
                  />
                  <span className=" border border-rule bg-paper px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                    {ev.category}
                  </span>
                </div>
                <h2 className="font-serif text-2xl text-ink sm:text-3xl">{ev.title}</h2>
                <div className="flex flex-wrap gap-4 font-mono text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-red" />
                    {ev.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red" />
                    {ev.location}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-ink">{ev.description}</p>
                <div className="flex flex-wrap gap-2">
                  {ev.highlights.map((h) => (
                    <span
                      key={h}
                      className=" border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] text-ink"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {ev.recapStorySlug && (
                <div className="border-t border-rule pt-3">
                  <Link
                    href={`/stories/${ev.recapStorySlug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-red hover:underline"
                  >
                    Read Related Story <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </article>
        ))}
        </div>
      )}
    </div>
  );
}
