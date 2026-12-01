import type { Metadata } from "next";
import { getPublicDepartmentNews } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { DepartmentNewsBoard } from "@/components/news/DepartmentNewsBoard";
import { SignalMarquee } from "@/components/retro/SignalMarquee";

export const metadata: Metadata = {
  title: "Department News & Dispatches",
  description:
    "Recent news, lab updates, tapeout announcements, and alumni chapter notices from ECE at NIT Rourkela.",
};

export default async function DepartmentNewsPage() {
  const departmentNews = await getPublicDepartmentNews();

  return (
    <div className="space-y-8 pb-12">
      <SignalMarquee
        variant="dark"
        items={[
          "ECE DEPARTMENT DISPATCH",
          "65NM CMOS TAPEOUT SLOT",
          "20 GHZ VNA BENCH OPEN",
          "ALUMNI SUMMER PORTFOLIO CLINICS",
          "EC-HO PULSE ISSUE 02 OUT NOW",
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-4 sm:px-6">
        <header className="space-y-3 border-b-2 border-ink pb-7">
          <SectionLabel text="Department Dispatch · NIT Rourkela" />
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Recent News &amp; Department Updates
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            Timely dispatches across ECE laboratories, faculty research milestones,
            alumni initiatives, and student editorial releases—curated by ECE-RNC.
          </p>
        </header>

        <DepartmentNewsBoard items={departmentNews} />
      </div>
    </div>
  );
}
