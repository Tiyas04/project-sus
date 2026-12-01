import type { Metadata } from "next";
import Link from "next/link";
import { Download, Eye } from "lucide-react";
import { getPublicIssues } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { IssueCover3D } from "@/components/three/IssueCover3D";
import { SignalMarquee } from "@/components/retro/SignalMarquee";

export const metadata: Metadata = {
  title: "Ec-ho Pulse · Department Newsletter Archive",
  description:
    "Browse every edition of Ec-ho Pulse, ECE-RNC's official newsletter. Read PDFs directly in your browser or download printable issues.",
};

export default async function NewsletterArchivePage() {
  const issues = await getPublicIssues();

  return (
    <div className="space-y-10 pb-12">
      <SignalMarquee
        variant="orange"
        items={[
          "EC-HO PULSE NEWSLETTER",
          "OFFICIAL ECE-RNC EDITORIAL EDITIONS",
          "PUBLISHED BY ECE-RNC · NIT ROURKELA",
          "VIEW EVERY EDITION IN BROWSER OR DOWNLOAD PDF",
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-4">
        <header className="space-y-4 border-b-2 border-ink pb-8">
          <SectionLabel text="Newsletter Archive · PDF Editions" />
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Ec-ho Pulse Newsletter Rack
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            <strong>Ec-ho Pulse</strong> is ECE-RNC&apos;s official departmental
            newsletter. Pick any edition below to launch the built-in PDF viewer or
            download the full spread.
          </p>
        </header>

        {issues.length === 0 ? (
          <div className="border-2 border-dashed border-ink bg-warm-white p-10 text-center">
            <p className="font-serif text-2xl text-ink">
              No newsletter editions published in the backend yet.
            </p>
            <p className="mt-2 text-sm text-muted">
              Admin and Editorial Team members can upload Issue PDFs from the studio.
            </p>
            <Link
              href="/admin"
              className="mt-4 inline-block border-2 border-ink bg-theme-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-theme-primary-fg"
            >
              Upload Edition in Editorial Studio &rarr;
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {issues.map((issue) => (
              <article
                key={issue.slug}
                className="grid items-center gap-8 border-2 border-ink bg-warm-white p-6 shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12 lg:p-8"
              >
                <div className="lg:col-span-4">
                  <IssueCover3D
                    issueNumber={issue.issueNumber}
                    title={issue.title}
                    seasonLabel={issue.seasonLabel}
                    coverImage={issue.coverImage}
                    href={`/newsletter/${issue.slug}`}
                    pageCount={issue.pageCount}
                  />
                </div>

                <div className="space-y-5 lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="border border-ink bg-orange px-3 py-0.5 font-mono text-xs font-bold uppercase text-ink">
                      {issue.issueNumber} · {issue.volume}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {issue.publishedDate} · {issue.pageCount} Pages · Digital Newsletter
                    </span>
                  </div>

                  <div>
                    <h2 className="font-serif text-3xl text-ink sm:text-4xl">
                      <Link
                        href={`/newsletter/${issue.slug}`}
                        className="hover:text-theme-primary"
                      >
                        {issue.title}
                      </Link>
                    </h2>
                    <p className="mt-2 text-base leading-relaxed text-muted">
                      {issue.subtitle}
                    </p>
                  </div>

                  {issue.highlights.length > 0 && (
                    <div className="border border-rule bg-paper p-4">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-theme-primary">
                        Inside this newsletter edition
                      </p>
                      <ul className="mt-2 grid gap-1.5 text-sm text-ink sm:grid-cols-2">
                        {issue.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-theme-primary" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={`/newsletter/${issue.slug}#pdf-reader`}
                      className="inline-flex items-center gap-2 border-2 border-ink bg-theme-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] transition hover:bg-theme-primary-dark"
                    >
                      <Eye className="h-4 w-4" />
                      Read Full Newsletter
                    </Link>
                    <a
                      href={issue.pdfUrl}
                      download
                      className="inline-flex items-center gap-2 border-2 border-ink bg-warm-white px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-paper-deep"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
