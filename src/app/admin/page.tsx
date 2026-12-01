import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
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
  listAllSubmissions,
  listEditorialUsers,
} from "@/lib/server/cms-repository";
import { getBackendDiagnostics } from "@/lib/server/diagnostics";

export const metadata: Metadata = {
  title: "Editorial Studio & CMS — ECE-RNC",
  description:
    "Authenticated Admin and Student Body dashboard for verifying public submissions and managing Ec-ho Pulse & ECE-RNC content.",
};

async function ProtectedAdminContent() {
  const teamUser = await getAuthenticatedTeamUser();
  if (!teamUser) {
    redirect("/admin/login");
  }

  const [
    submissions,
    users,
    issues,
    events,
    people,
    labs,
    gallery,
    campusStories,
    news,
    achievements,
    leadershipMessages,
    backendDiagnostics,
  ] = await Promise.all([
    listAllSubmissions().catch(() => []),
    teamUser.role === "admin" ? listEditorialUsers().catch(() => []) : Promise.resolve([]),
    getPublicIssues().catch(() => []),
    getPublicEvents().catch(() => []),
    getPublicPeople().catch(() => []),
    getPublicLabs().catch(() => []),
    getPublicGallery().catch(() => []),
    getPublicCampusStories().catch(() => []),
    getPublicDepartmentNews().catch(() => []),
    getPublicAchievements().catch(() => []),
    getPublicLeadershipMessages().catch(() => []),
    getBackendDiagnostics(),
  ]);

  return (
    <AdminWorkspace
      teamUser={teamUser}
      backendDiagnostics={backendDiagnostics}
      initialSubmissions={submissions}
      initialUsers={users}
      initialIssues={issues}
      initialEvents={events}
      initialPeople={people}
      initialLabs={labs}
      initialGallery={gallery}
      initialCampusStories={campusStories}
      initialNews={news}
      initialAchievements={achievements}
      initialLeadership={leadershipMessages}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-6">
        <div>
          <span className="inline-block border-2 border-ink bg-theme-secondary px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-theme-secondary-fg">
            ECE-RNC // EDITORIAL &amp; ADMIN STUDIO
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold text-ink sm:text-5xl">
            Content Control &amp; Verification Desk
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Verify unverified public drafts and achievement nominations, upload
            Ec-ho Pulse PDFs and department photos to Supabase Storage, and
            publish events, campus life stories, news, faculty &amp; labs.
          </p>
        </div>

        <Link
          href="/"
          className="border-2 border-ink bg-paper-light px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-theme-secondary hover:text-theme-secondary-fg"
        >
          View Live Public Site &rarr;
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="border-2 border-ink bg-paper-light p-8 shadow-retro">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Verifying JWT access &amp; refresh session...
            </p>
          </div>
        }
      >
        <ProtectedAdminContent />
      </Suspense>
    </div>
  );
}
