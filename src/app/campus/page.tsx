import type { Metadata } from "next";
import Link from "next/link";
import { PenSquare } from "lucide-react";
import { getPublicCampusStories, getPublicEvents } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { CampusCorkboard } from "@/components/campus/CampusCorkboard";
import { SignalMarquee } from "@/components/retro/SignalMarquee";

export const metadata: Metadata = {
  title: "Campus Life · ECE Block & Department Stories",
  description:
    "Explore NIT Rourkela ECE campus life, department stories, late-night lab culture, and student life—standalone from newsletter issues.",
};

export default function CampusPage() {
  // Uses standalone campusStories (no issueSlug / no Ec-ho Pulse issue coupling)
  return <CampusPageInner />;
}

async function CampusPageInner() {
  const [stories, events] = await Promise.all([
    getPublicCampusStories(),
    getPublicEvents(),
  ]);

  return (
    <div className="space-y-8 pb-12">
      <SignalMarquee
        variant="teal"
        items={[
          "ECE CAMPUS LIFE & DEPARTMENT STORIES",
          "LATE-NIGHT ANALOG BENCH",
          "CANTEEN CHAI CHRONICLES",
          "WHITEBOARD HAIKUS & CLUB CULTURE",
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-4 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-7">
          <div className="max-w-2xl space-y-3">
            <SectionLabel text="Campus Life & Department Chronicles" tone="teal" />
            <h1 className="font-serif text-4xl text-ink sm:text-5xl">
              The ECE Block Corkboard &amp; Stories
            </h1>
            <p className="text-base leading-relaxed text-muted">
              Standalone stories about everyday campus life, department culture, and
              hostel memories at NIT Rourkela—pick any zone and click{" "}
              <strong>Read Full Story</strong>.
            </p>
          </div>
          <Link
            href="/contribute"
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-mustard px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink shadow-[2px_2px_0_#2A1B18] hover:bg-orange"
          >
            <PenSquare className="h-3.5 w-3.5" />
            Submit Campus Story
          </Link>
        </header>

        <CampusCorkboard stories={stories} events={events} />
      </div>
    </div>
  );
}
