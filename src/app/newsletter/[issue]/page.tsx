import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublicIssueBySlug } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { IssuePdfViewer } from "@/components/newsletter/IssuePdfViewer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ issue: string }>;
}): Promise<Metadata> {
  const { issue: slug } = await params;
  const edition = await getPublicIssueBySlug(slug);
  if (!edition) {
    return { title: "Issue Not Found" };
  }
  return {
    title: `Ec-ho Pulse ${edition.issueNumber}: ${edition.title}`,
    description: edition.subtitle,
  };
}

async function IssueDetailContent({
  params,
}: {
  params: Promise<{ issue: string }>;
}) {
  const { issue: slug } = await params;
  const edition = await getPublicIssueBySlug(slug);
  if (!edition) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      <div>
        <Link
          href="/newsletter"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ec-ho Pulse Archive
        </Link>
      </div>

      <header className="grid items-center gap-8 border-2 border-ink bg-paper-deep p-6 shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12 lg:p-10">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <SectionLabel text={`Ec-ho Pulse · ${edition.issueNumber}`} />
            <span className="font-mono text-xs text-muted">
              {edition.volume} &middot; {edition.seasonLabel} &middot;{" "}
              {edition.publishedDate}
            </span>
          </div>
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            {edition.title}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            {edition.subtitle}
          </p>

          <div className="border border-rule bg-warm-white p-5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-theme-primary">
              Editor&apos;s Note &middot; {edition.editorName}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {edition.editorsNote}
            </p>
          </div>
        </div>

        <div className="lg:col-span-4">
          <Image
            src={edition.coverImage}
            alt={`${edition.issueNumber} cover artwork`}
            width={600}
            height={800}
            unoptimized
            className="mx-auto w-full max-w-[270px] border-2 border-ink shadow-[5px_5px_0_#2A1B18]"
          />
        </div>
      </header>

      <IssuePdfViewer
        pdfUrl={edition.pdfUrl}
        title={edition.title}
        issueNumber={edition.issueNumber}
        pageCount={edition.pageCount}
      />
    </div>
  );
}

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ issue: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 font-mono text-xs uppercase text-muted">
          Loading Ec-ho Pulse edition...
        </div>
      }
    >
      <IssueDetailContent params={params} />
    </Suspense>
  );
}
