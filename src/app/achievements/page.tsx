import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { getPublicAchievements } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";

export const metadata: Metadata = {
  title: "Achievements & Small Wins",
  description: "Celebrating student, faculty, and community milestones in ECE at NIT Rourkela.",
};

export default async function AchievementsPage() {
  const achievements = await getPublicAchievements();

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
      <header className="space-y-4 border-b-2 border-ink pb-8">
        <SectionLabel text="Small Wins" />
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Milestones, Paper Accepts & Lab Wins
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          From national hardware podiums to open-source fresher guides and first IEEE
          publications—shout-outs across the ECE community.
        </p>
      </header>

      {achievements.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
          <p className="font-mono text-xs uppercase text-muted">
            No verified achievements published in the backend yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
        {achievements.map((item) => (
          <article
            key={item.id}
            className="zine-card flex flex-col justify-between p-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 border border-ink bg-orange px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
                  <Award className="h-3 w-3" />
                  {item.category}
                </span>
                <span className="font-mono text-xs text-muted">{item.date}</span>
              </div>
              <h2 className="font-serif text-2xl text-ink">{item.title}</h2>
              <p className="font-mono text-xs font-semibold text-red">{item.recipient}</p>
              <p className="text-sm leading-relaxed text-muted">{item.summary}</p>
            </div>
            <div className="mt-4 border-t border-rule pt-3 font-mono text-[11px] uppercase tracking-wider text-muted">
              Department: {item.tag}
            </div>
          </article>
        ))}
        </div>
      )}

      <div className=" border-2 border-ink bg-paper-deep p-6 text-center sm:p-8">
        <p className="font-serif text-2xl text-ink">
          Know a classmate or lab team who pulled off something awesome?
        </p>
        <Link
          href="/contribute"
          className="mt-4 inline-block border-2 border-ink bg-theme-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] transition hover:bg-theme-primary-dark"
        >
          Nominate an Achievement
        </Link>
      </div>
    </div>
  );
}
