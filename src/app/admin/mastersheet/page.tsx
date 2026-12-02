import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MastersheetUploader } from "@/components/admin/MastersheetUploader";
import {
  getPublicAchievements,
  getPublicCampusStories,
  getPublicDepartmentNews,
  getPublicEvents,
  getPublicGallery,
  getPublicIssues,
  getPublicLabs,
  getPublicLeadershipMessages,
  getPublicPeople,
} from "@/lib/server/cms-repository";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";

export const metadata: Metadata = {
  title: "Mastersheet Upload Hub — ECE-RNC Editorial Studio",
  description:
    "Upload a complete all-fields Excel/CSV mastersheet to populate issues, events, news, achievements, people, labs, gallery, campus stories, and leadership messages.",
};

async function ProtectedMastersheetContent() {
  const teamUser = await getAuthenticatedTeamUser();
  if (!teamUser) {
    redirect("/admin/login");
  }

  const [
    issues,
    events,
    news,
    achievements,
    people,
    labs,
    gallery,
    campus,
    leadership,
  ] = await Promise.all([
    getPublicIssues().catch(() => []),
    getPublicEvents().catch(() => []),
    getPublicDepartmentNews().catch(() => []),
    getPublicAchievements().catch(() => []),
    getPublicPeople().catch(() => []),
    getPublicLabs().catch(() => []),
    getPublicGallery().catch(() => []),
    getPublicCampusStories().catch(() => []),
    getPublicLeadershipMessages().catch(() => []),
  ]);

  return (
    <MastersheetUploader
      teamUser={teamUser}
      liveData={{
        issues,
        events,
        news,
        achievements,
        people,
        labs,
        gallery,
        campus,
        leadership,
      }}
    />
  );
}

export default function MastersheetPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3 font-mono text-xs text-muted">
        <span>ECE-RNC STUDIO // MASTERSHEET IMPORTER</span>
        <Link href="/admin" className="font-bold text-theme-primary hover:underline">
          ← Back to Editorial Studio
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="border-2 border-ink bg-warm-white p-10 text-center font-mono text-xs uppercase text-muted">
            Loading Mastersheet Hub &amp; Live Database Snapshot...
          </div>
        }
      >
        <ProtectedMastersheetContent />
      </Suspense>
    </div>
  );
}
