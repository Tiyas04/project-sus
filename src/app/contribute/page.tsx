import type { Metadata } from "next";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { ContributionForm } from "@/components/forms/ContributionForm";

export const metadata: Metadata = {
  title: "Submit Draft or Nominate",
  description:
    "Directly submit a campus life draft, report, department news item, or achievement nomination to the ECE-RNC editorial team.",
};

export default function ContributePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
      <header className="space-y-4 border-b-2 border-ink pb-8">
        <SectionLabel text="Open Submissions · No Login Needed" tone="mustard" />
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Submit a Draft, Report, News, or Achievement Nomination
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          Anyone in the ECE community can submit directly below without creating an
          account. Every entry is stored privately as{" "}
          <strong>Unverified</strong> and goes live on the public website only after
          verification by the ECE-RNC Admin or Student Body team.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ContributionForm />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border-2 border-ink bg-paper-deep p-6 shadow-[4px_4px_0_#2A1B18]">
            <h2 className="font-serif text-2xl text-ink">Verification Pipeline</h2>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
              <li>
                <strong className="font-mono text-xs uppercase text-teal">
                  1. Direct Submission:
                </strong>{" "}
                Choose Campus Story, Achievement Nomination, Department News, or Report.
              </li>
              <li>
                <strong className="font-mono text-xs uppercase text-cobalt">
                  2. Unverified Queue:
                </strong>{" "}
                Saved securely in Supabase—completely invisible to public readers.
              </li>
              <li>
                <strong className="font-mono text-xs uppercase text-red">
                  3. Editorial Verification:
                </strong>{" "}
                Verified &amp; approved items automatically publish to the live site.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
