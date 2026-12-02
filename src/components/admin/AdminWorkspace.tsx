"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { SheetUploadPanel } from "@/components/admin/SheetUploadPanel";
import type {
  AchievementItem,
  CampusEvent,
  CampusStory,
  DepartmentLab,
  DepartmentNewsItem,
  EditorialUser,
  GalleryItem,
  IssueEdition,
  LeadershipMessage,
  PersonProfile,
  UnverifiedSubmission,
} from "@/types/editorial";

interface BackendDiagnostics {
  configured: boolean;
  imagekitConfigured: boolean;
  ok: boolean;
  counts: Record<string, number>;
  errors: Record<string, string>;
}

interface AdminWorkspaceProps {
  teamUser: EditorialUser;
  backendDiagnostics: BackendDiagnostics;
  initialSubmissions: UnverifiedSubmission[];
  initialUsers: EditorialUser[];
  initialIssues: IssueEdition[];
  initialEvents: CampusEvent[];
  initialPeople: PersonProfile[];
  initialLabs: DepartmentLab[];
  initialGallery: GalleryItem[];
  initialCampusStories: CampusStory[];
  initialNews: DepartmentNewsItem[];
  initialAchievements: AchievementItem[];
  initialLeadership: LeadershipMessage[];
}

type StudioTab =
  | "queue"
  | "issues"
  | "dispatches"
  | "directory"
  | "team";

type DispatchKind = "events" | "news" | "achievements" | "leadership";
type DirectoryKind = "people" | "labs" | "gallery" | "campus";

const SUBMISSION_BADGE: Record<UnverifiedSubmission["status"], string> = {
  Unverified: "bg-theme-secondary text-theme-secondary-fg border-ink",
  Approved: "bg-teal text-warm-white border-ink",
  Rejected: "bg-red text-warm-white border-ink",
};

const SUBMISSION_TYPE_LABEL: Record<
  UnverifiedSubmission["submissionType"],
  string
> = {
  achievement_nomination: "Achievement Nomination",
  campus_story: "Campus Life Story",
  department_news: "Department News",
  report: "Field Report",
};

function splitLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitComma(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminWorkspace({
  teamUser,
  backendDiagnostics,
  initialSubmissions,
  initialUsers,
  initialIssues,
  initialEvents,
  initialPeople,
  initialLabs,
  initialGallery,
  initialCampusStories,
  initialNews,
  initialAchievements,
  initialLeadership,
}: AdminWorkspaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<StudioTab>("queue");
  const [statusBanner, setStatusBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  // State collections
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [queueFilter, setQueueFilter] = useState<
    "All" | UnverifiedSubmission["status"]
  >("Unverified");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [issues, setIssues] = useState(initialIssues);
  const [events, setEvents] = useState(initialEvents);
  const [newsList, setNewsList] = useState(initialNews);
  const [achievements, setAchievements] = useState(initialAchievements);
  const [people, setPeople] = useState(initialPeople);
  const [labs, setLabs] = useState(initialLabs);
  const [gallery, setGallery] = useState(initialGallery);
  const [campusStories, setCampusStories] = useState(initialCampusStories);
  const [leadershipList, setLeadershipList] = useState(initialLeadership);
  const [teamUsers, setTeamUsers] = useState(initialUsers);

  const [dispatchKind, setDispatchKind] = useState<DispatchKind>("events");
  const [directoryKind, setDirectoryKind] = useState<DirectoryKind>("people");
  const [imageProvider, setImageProvider] = useState<"both" | "supabase" | "imagekit">(
    "both",
  );
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState(false);

  // Issue form
  const [issueForm, setIssueForm] = useState({
    issueNumber: "Issue 03",
    volume: "Vol. 01",
    title: "",
    subtitle: "",
    theme: "",
    publishedDate: "May 2025",
    seasonLabel: "Spring 2025",
    pageCount: "8",
    pdfUrl: "",
    coverImage: "/images/cover-issue-02.svg",
    editorsNote: "",
    editorName: teamUser.name,
    highlights: "",
  });

  // Event form
  const [eventForm, setEventForm] = useState({
    title: "",
    eventDate: "",
    location: "",
    category: "Workshop" as CampusEvent["category"],
    description: "",
    highlights: "",
    image: "/images/story-hardware-hack.svg",
    status: "Upcoming" as CampusEvent["status"],
  });

  // News form
  const [newsForm, setNewsForm] = useState({
    code: "NEWS // 07",
    title: "",
    category: "Department" as DepartmentNewsItem["category"],
    newsType: "Department Dispatch",
    dateLabel: "",
    authorOrSource: "ECE Department Office",
    summary: "",
    body: "",
    tags: "",
  });

  // Achievement form
  const [achForm, setAchForm] = useState({
    title: "",
    recipient: "",
    category: "Research" as AchievementItem["category"],
    dateLabel: "",
    summary: "",
    tag: "Recognition",
  });

  // People form
  const [personForm, setPersonForm] = useState({
    name: "",
    role: "",
    category: "Faculty" as PersonProfile["category"],
    batchOrLab: "",
    bio: "",
    works: "",
    quote: "",
    photoUrl: "",
    initials: "",
    avatarColor: "#1E6F68",
  });

  // Lab form
  const [labForm, setLabForm] = useState({
    code: "LAB // 05",
    name: "",
    leadFaculty: "",
    focusAreas: "",
    equipment: "",
    summary: "",
    recentWork: "",
  });

  // Gallery form
  const [galleryForm, setGalleryForm] = useState({
    frameCode: "07A",
    title: "",
    caption: "",
    photographer: teamUser.name,
    dateLabel: "",
    location: "",
    exposure: "35mm Film Scan",
    category: "Campus Life",
    imageUrl: "",
    alt: "",
    aspect: "wide" as GalleryItem["aspect"],
  });

  // Campus story form
  const [campusForm, setCampusForm] = useState({
    title: "",
    dek: "",
    zoneId: "department" as CampusStory["zoneId"],
    category: "Campus Life" as CampusStory["category"],
    authorName: teamUser.name,
    authorRole: teamUser.affiliation,
    publishedDate: "",
    heroImage: "/images/gallery-campus-dawn.svg",
    heroCredit: "ECE-RNC Media",
    heroAlt: "Campus life photograph",
    pullQuote: "",
    tags: "",
    body: "",
  });

  // Leadership message form
  const [leadershipForm, setLeadershipForm] = useState({
    stamp: "04 // MESSAGE",
    roleTitle: "",
    personName: "",
    designation: "",
    initials: "EC",
    accentColor: "#1E6F68",
    headline: "",
    message: "",
    signoff: "",
    sortOrder: "4",
  });

  async function uploadAsset(
    file: File,
    folder: string,
    fieldKey: string,
    onUrl: (url: string) => void,
  ) {
    setUploadingField(fieldKey);
    setStatusBanner(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      fd.append("provider", imageProvider);

      const res = await fetch("/api/uploads", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || "Upload failed.",
        });
        return;
      }
      onUrl(data.url);
      const targetText =
        data.provider === "both"
          ? "Supabase Bucket + ImageKit CDN"
          : data.provider === "imagekit"
            ? "ImageKit CDN"
            : `Supabase Bucket (${data.bucket ?? "storage"})`;
      setStatusBanner({
        kind: "ok",
        text: `Uploaded ${file.name} via ${targetText}.${data.warning ? ` Note: ${data.warning}` : ""}`,
      });
    } catch {
      setStatusBanner({
        kind: "err",
        text: "Network error while uploading file.",
      });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmissionAction(
    id: string,
    action: "approve" | "reject",
  ) {
    setBusyId(id);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reviewerNote: reviewNotes[id] ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || "Verification update failed.",
        });
        return;
      }
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? data.submission : item)),
      );
      setStatusBanner({
        kind: "ok",
        text:
          action === "approve"
            ? "Submission verified and published to public site."
            : "Submission marked as Rejected.",
      });
      router.refresh();
    } catch {
      setStatusBanner({
        kind: "err",
        text: "Network error during verification.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function refreshCmsList<T>(resource: string, setter: (items: T[]) => void) {
    const res = await fetch(`/api/cms/${resource}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setter(data.items);
      }
    }
  }

  async function submitCmsCreate(
    resource: string,
    payload: unknown,
    onSuccess: () => void,
    refreshFn: () => Promise<void>,
  ) {
    setSavingForm(true);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/cms/${resource}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || `Unable to publish ${resource}.`,
        });
        return;
      }
      onSuccess();
      await refreshFn();
      setStatusBanner({
        kind: "ok",
        text: `Published new ${resource} entry to Supabase CMS.`,
      });
      router.refresh();
    } catch {
      setStatusBanner({
        kind: "err",
        text: "Network error while saving CMS entry.",
      });
    } finally {
      setSavingForm(false);
    }
  }

  async function handleCmsDelete(
    resource: string,
    id: string,
    refreshFn: () => Promise<void>,
  ) {
    setBusyId(id);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/cms/${resource}?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || "Note: Seed items cannot be deleted until stored in Supabase.",
        });
        return;
      }
      await refreshFn();
      setStatusBanner({
        kind: "ok",
        text: `Removed entry from ${resource}.`,
      });
      router.refresh();
    } catch {
      setStatusBanner({ kind: "err", text: "Failed to delete entry." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRotateJwt() {
    setStatusBanner(null);
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || "JWT refresh failed.",
        });
        return;
      }
      setStatusBanner({
        kind: "ok",
        text: `Rotated JWT Access + Refresh tokens for ${data.user.name}.`,
      });
      router.refresh();
    } catch {
      setStatusBanner({ kind: "err", text: "Token rotation failed." });
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleUserAdminAction(
    user: EditorialUser,
    action: "approve" | "reject" | "suspend" | "activate",
  ) {
    setBusyId(user.id);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({ kind: "err", text: data.error || "Update failed." });
        return;
      }
      setTeamUsers((prev) =>
        prev.map((u) => (u.id === user.id ? data.user : u)),
      );
      const labelMap = {
        approve: "approved for login",
        reject: "declined",
        suspend: "suspended",
        activate: "reactivated",
      };
      setStatusBanner({
        kind: "ok",
        text: `${data.user.name} (${data.user.email}) has been ${labelMap[action]}.`,
      });
    } catch {
      setStatusBanner({ kind: "err", text: "Failed to update user request." });
    } finally {
      setBusyId(null);
    }
  }

  const unverifiedCount = submissions.filter(
    (s) => s.status === "Unverified",
  ).length;
  const pendingAccessCount = teamUsers.filter(
    (u) => u.approvalStatus === "pending",
  ).length;
  const filteredSubmissions =
    queueFilter === "All"
      ? submissions
      : submissions.filter((s) => s.status === queueFilter);

  const tabs: { id: StudioTab; label: string }[] = [
    { id: "queue", label: `Unverified Queue (${unverifiedCount})` },
    { id: "issues", label: `Issues & PDFs (${issues.length})` },
    { id: "dispatches", label: "Events · News · Achievements · HoD" },
    { id: "directory", label: "People · Labs · Gallery · Campus" },
    ...(teamUser.role === "admin"
      ? [
          {
            id: "team" as const,
            label: `Access Requests (${pendingAccessCount}) · Team (${teamUsers.length})`,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-8">
      {/* Session Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-warm-white p-5 shadow-retro">
        <div className="flex flex-wrap items-center gap-3">
          <span className="border-2 border-ink bg-theme-primary px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg">
            {teamUser.role === "admin" ? "ADMIN // DB ROLE" : "STUDENT BODY"}
          </span>
          <div>
            <p className="font-serif text-xl font-bold text-ink">
              {teamUser.name}
            </p>
            <p className="font-mono text-xs text-ink-muted">
              {teamUser.email} · {teamUser.affiliation}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/mastersheet"
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-theme-secondary px-3 py-2 font-mono text-xs font-bold uppercase text-theme-secondary-fg transition-colors hover:bg-orange"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Mastersheet Upload
          </Link>
          <button
            type="button"
            onClick={handleRotateJwt}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper-light px-3 py-2 font-mono text-xs font-bold uppercase text-ink transition-colors hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Rotate JWT Tokens
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-ink px-3 py-2 font-mono text-xs font-bold uppercase text-warm-white transition-colors hover:bg-red"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Live Supabase + ImageKit Diagnostics Bar */}
      <div className="space-y-3 border-2 border-ink bg-paper-light p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-mono text-xs font-bold uppercase text-ink">
              Supabase PostgreSQL:{" "}
              <span className={backendDiagnostics.ok ? "text-teal" : "text-red"}>
                {backendDiagnostics.ok
                  ? "CONNECTED"
                  : backendDiagnostics.configured
                    ? "PERMISSION / SCHEMA ERROR"
                    : "NOT CONFIGURED"}
              </span>
            </p>
            <p className="font-mono text-xs font-bold uppercase text-ink">
              ImageKit CDN:{" "}
              <span
                className={
                  backendDiagnostics.imagekitConfigured ? "text-teal" : "text-orange"
                }
              >
                {backendDiagnostics.imagekitConfigured
                  ? "CONFIGURED"
                  : "ADD KEYS IN .ENV"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-ink">
              <ImageIcon className="h-3.5 w-3.5 text-theme-primary" />
              Image Upload Target:
            </span>
            {(
              [
                { id: "both", label: "Bucket + ImageKit" },
                { id: "supabase", label: "Supabase Bucket" },
                { id: "imagekit", label: "ImageKit Only" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setImageProvider(opt.id)}
                className={`border px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                  imageProvider === opt.id
                    ? "border-ink bg-theme-primary text-theme-primary-fg"
                    : "border-rule bg-warm-white text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {Object.keys(backendDiagnostics.counts).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(backendDiagnostics.counts).map(([table, count]) => (
              <span
                key={table}
                className="border border-ink bg-warm-white px-2 py-0.5 font-mono text-[10px] text-ink"
              >
                {table}: {count}
              </span>
            ))}
          </div>
        )}
        {Object.keys(backendDiagnostics.errors).length > 0 && (
          <p className="font-mono text-[11px] text-red">
            Errors:{" "}
            {Object.entries(backendDiagnostics.errors)
              .map(([k, v]) => `${k} (${v})`)
              .join(" | ")}
          </p>
        )}
      </div>

      {statusBanner && (
        <div
          className={`flex items-center justify-between gap-3 border-2 border-ink p-4 font-mono text-xs font-bold ${
            statusBanner.kind === "ok"
              ? "bg-teal text-warm-white"
              : "bg-red text-warm-white"
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="border border-warm-white px-2 py-0.5 uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b-2 border-ink pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`border-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
              activeTab === tab.id
                ? "border-ink bg-theme-primary text-theme-primary-fg shadow-[3px_3px_0_#2A1B18]"
                : "border-rule bg-warm-white text-ink hover:border-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: UNVERIFIED SUBMISSIONS QUEUE */}
      {activeTab === "queue" && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                Unverified Public Submissions
              </h2>
              <p className="text-xs text-ink-muted">
                Public visitors submit achievements, campus life stories, news
                tips, and reports directly without login. Nothing appears publicly
                until verified here.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["Unverified", "Approved", "Rejected", "All"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setQueueFilter(st)}
                    className={`border-2 px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                      queueFilter === st
                        ? "border-ink bg-theme-secondary text-theme-secondary-fg"
                        : "border-rule bg-paper-light text-ink"
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="border-2 border-dashed border-ink bg-paper-light p-8 text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                No {queueFilter.toLowerCase()} submissions in Supabase queue.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubmissions.map((sub) => (
                <article
                  key={sub.id}
                  className="border-2 border-ink bg-warm-white p-6 shadow-retro"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${SUBMISSION_BADGE[sub.status]}`}
                        >
                          {sub.status}
                        </span>
                        <span className="border border-ink bg-paper px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                          {SUBMISSION_TYPE_LABEL[sub.submissionType]}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-ink-muted">
                          {sub.category}
                          {sub.newsType ? ` · ${sub.newsType}` : ""}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-ink">
                        {sub.title}
                      </h3>
                      <p className="text-sm font-medium text-ink-muted">
                        {sub.dek}
                      </p>
                    </div>

                    <div className="text-right font-mono text-[11px] text-ink-muted">
                      <p className="font-bold text-ink">{sub.submitterName}</p>
                      <p>{sub.submitterAffiliation}</p>
                      <p>{sub.submitterContact}</p>
                    </div>
                  </div>

                  {sub.recipientOrSubject && (
                    <p className="mt-3 font-mono text-xs text-ink">
                      <span className="font-bold uppercase">
                        Subject / Recipient:
                      </span>{" "}
                      {sub.recipientOrSubject}
                    </p>
                  )}

                  <div className="mt-4 border-l-2 border-ink bg-paper p-4 text-sm leading-relaxed text-ink whitespace-pre-line">
                    {sub.body}
                  </div>

                  {sub.attachmentUrl && (
                    <p className="mt-3 font-mono text-xs text-cobalt">
                      Attachment URL:{" "}
                      <a
                        href={sub.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        {sub.attachmentUrl}
                      </a>
                    </p>
                  )}

                  {sub.status === "Unverified" ? (
                    <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-rule pt-4">
                      <div className="min-w-[240px] flex-1">
                        <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-ink-muted">
                          Verification / Reviewer Note
                        </label>
                        <input
                          type="text"
                          value={reviewNotes[sub.id] ?? ""}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({
                              ...prev,
                              [sub.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional verification note..."
                          className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-xs text-ink"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleSubmissionAction(sub.id, "approve")}
                        className="inline-flex items-center gap-1.5 border-2 border-ink bg-teal px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white hover:bg-ink disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify &amp; Publish
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleSubmissionAction(sub.id, "reject")}
                        className="inline-flex items-center gap-1.5 border-2 border-ink bg-red px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white hover:bg-ink disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <p className="mt-4 font-mono text-[11px] text-ink-muted">
                      Status: {sub.status}
                      {sub.reviewerNote ? ` — "${sub.reviewerNote}"` : ""}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: ISSUES & PDF UPLOAD */}
      {activeTab === "issues" && (
        <div className="space-y-6">
          <SheetUploadPanel
            resource="issues"
            onImported={() => refreshCmsList("issues", setIssues)}
            onStatus={setStatusBanner}
          />
          <section className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCmsCreate(
                "issues",
                {
                  ...issueForm,
                  pageCount: Number(issueForm.pageCount) || 8,
                  highlights: splitLines(issueForm.highlights),
                },
                () =>
                  setIssueForm((prev) => ({
                    ...prev,
                    title: "",
                    subtitle: "",
                    theme: "",
                    pdfUrl: "",
                    editorsNote: "",
                    highlights: "",
                  })),
                () => refreshCmsList("issues", setIssues),
              );
            }}
            className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-7"
          >
            <div className="flex items-center gap-2 border-b border-ink pb-3">
              <FileText className="h-4 w-4 text-theme-primary" />
              <h2 className="font-serif text-2xl font-bold text-ink">
                Publish New Ec-ho Pulse Issue (PDF)
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Issue #
                </span>
                <input
                  required
                  value={issueForm.issueNumber}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, issueNumber: e.target.value }))
                  }
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Volume
                </span>
                <input
                  required
                  value={issueForm.volume}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, volume: e.target.value }))
                  }
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Season / Date
                </span>
                <input
                  required
                  value={issueForm.seasonLabel}
                  onChange={(e) =>
                    setIssueForm((p) => ({
                      ...p,
                      seasonLabel: e.target.value,
                      publishedDate: e.target.value,
                    }))
                  }
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Issue Title
                </span>
                <input
                  required
                  value={issueForm.title}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Silicon & Spectrum"
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Theme
                </span>
                <input
                  required
                  value={issueForm.theme}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, theme: e.target.value }))
                  }
                  placeholder="Embedded Edge & Mixed-Signal"
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label className="block">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                Subtitle
              </span>
              <input
                required
                value={issueForm.subtitle}
                onChange={(e) =>
                  setIssueForm((p) => ({ ...p, subtitle: e.target.value }))
                }
                placeholder="Inside the VLSI tape-out, SDR labs, and spring project demos."
                className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
              />
            </label>

            <div className="grid gap-4 border-2 border-dashed border-ink bg-paper p-4 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase text-ink">
                  1. Upload Issue PDF (ece-rnc-issues)
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-theme-primary px-3 py-1.5 font-mono text-xs font-bold uppercase text-theme-primary-fg">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === "issue-pdf"
                    ? "Uploading PDF..."
                    : "Choose PDF"}
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadAsset(f, "issues", "issue-pdf", (url) =>
                          setIssueForm((p) => ({ ...p, pdfUrl: url })),
                        );
                      }
                    }}
                  />
                </label>
                <input
                  required
                  value={issueForm.pdfUrl}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, pdfUrl: e.target.value }))
                  }
                  placeholder="PDF URL (filled after upload or paste)"
                  className="mt-2 w-full border border-ink bg-warm-white px-2.5 py-1.5 font-mono text-[11px]"
                />
              </div>

              <div>
                <p className="font-mono text-[10px] font-bold uppercase text-ink">
                  2. Cover Image (ece-rnc-media)
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-theme-secondary px-3 py-1.5 font-mono text-xs font-bold uppercase text-theme-secondary-fg">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === "issue-cover"
                    ? "Uploading Cover..."
                    : "Choose Cover"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadAsset(f, "covers", "issue-cover", (url) =>
                          setIssueForm((p) => ({ ...p, coverImage: url })),
                        );
                      }
                    }}
                  />
                </label>
                <input
                  required
                  value={issueForm.coverImage}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, coverImage: e.target.value }))
                  }
                  className="mt-2 w-full border border-ink bg-warm-white px-2.5 py-1.5 font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Editor Name
                </span>
                <input
                  required
                  value={issueForm.editorName}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, editorName: e.target.value }))
                  }
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Page Count
                </span>
                <input
                  type="number"
                  min={1}
                  value={issueForm.pageCount}
                  onChange={(e) =>
                    setIssueForm((p) => ({ ...p, pageCount: e.target.value }))
                  }
                  className="mt-1 w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label className="block">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                Editor&apos;s Note
              </span>
              <textarea
                required
                rows={3}
                value={issueForm.editorsNote}
                onChange={(e) =>
                  setIssueForm((p) => ({ ...p, editorsNote: e.target.value }))
                }
                className="mt-1 w-full border-2 border-ink bg-paper-light p-3 text-sm"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                Issue Highlights (one per line)
              </span>
              <textarea
                rows={3}
                value={issueForm.highlights}
                onChange={(e) =>
                  setIssueForm((p) => ({ ...p, highlights: e.target.value }))
                }
                placeholder="VLSI Tape-out Chronicle&#10;RF Lab Open House Recap"
                className="mt-1 w-full border-2 border-ink bg-paper-light p-3 text-sm"
              />
            </label>

            <button
              type="submit"
              disabled={savingForm}
              className="inline-flex items-center gap-2 border-2 border-ink bg-theme-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] hover:bg-ink hover:text-warm-white disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Publish Ec-ho Pulse Issue
            </button>
          </form>

          <div className="space-y-4 lg:col-span-5">
            <h3 className="font-serif text-xl font-bold text-ink">
              Existing Editions ({issues.length})
            </h3>
            {issues.map((iss) => (
              <div
                key={iss.slug}
                className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
              >
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase text-theme-primary">
                    {iss.issueNumber} · {iss.seasonLabel}
                  </p>
                  <p className="font-serif text-lg font-bold text-ink">
                    {iss.title}
                  </p>
                  <a
                    href={iss.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block font-mono text-[11px] text-cobalt underline"
                  >
                    Open PDF Edition
                  </a>
                </div>
                {iss.id && (
                  <button
                    type="button"
                    disabled={busyId === iss.id}
                    onClick={() =>
                      handleCmsDelete("issues", iss.id!, () =>
                        refreshCmsList("issues", setIssues),
                      )
                    }
                    className="border border-ink bg-warm-white p-2 text-red hover:bg-red hover:text-warm-white"
                    title="Delete from database"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
        </div>
      )}

      {/* TAB 3: EVENTS · NEWS · ACHIEVEMENTS · LEADERSHIP */}
      {activeTab === "dispatches" && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "events", label: `Events (${events.length})` },
                { id: "news", label: `Dept. News (${newsList.length})` },
                {
                  id: "achievements",
                  label: `Achievements (${achievements.length})`,
                },
                {
                  id: "leadership",
                  label: `HoD & Leadership (${leadershipList.length})`,
                },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDispatchKind(d.id)}
                className={`border-2 px-4 py-1.5 font-mono text-xs font-bold uppercase ${
                  dispatchKind === d.id
                    ? "border-ink bg-theme-secondary text-theme-secondary-fg"
                    : "border-rule bg-warm-white text-ink"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {dispatchKind === "events" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="events"
                onImported={() => refreshCmsList("events", setEvents)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "events",
                    {
                      ...eventForm,
                      highlights: splitLines(eventForm.highlights),
                    },
                    () =>
                      setEventForm({
                        title: "",
                        eventDate: "",
                        location: "",
                        category: "Workshop",
                        description: "",
                        highlights: "",
                        image: "/images/story-hardware-hack.svg",
                        status: "Upcoming",
                      }),
                    () => refreshCmsList("events", setEvents),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Add Event Schedule
                </h3>
                <input
                  required
                  placeholder="Event title"
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Date & Time (e.g. Oct 14, 2025 · 4:00 PM)"
                    value={eventForm.eventDate}
                    onChange={(e) =>
                      setEventForm((p) => ({ ...p, eventDate: e.target.value }))
                    }
                    className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Venue / Lab"
                    value={eventForm.location}
                    onChange={(e) =>
                      setEventForm((p) => ({ ...p, location: e.target.value }))
                    }
                    className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={eventForm.category}
                    onChange={(e) =>
                      setEventForm((p) => ({
                        ...p,
                        category: e.target.value as CampusEvent["category"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Talk">Talk</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Community">Community</option>
                  </select>
                  <select
                    value={eventForm.status}
                    onChange={(e) =>
                      setEventForm((p) => ({
                        ...p,
                        status: e.target.value as CampusEvent["status"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Recap">Recap</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Event summary & syllabus..."
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Highlights (one per line)"
                  value={eventForm.highlights}
                  onChange={(e) =>
                    setEventForm((p) => ({ ...p, highlights: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold uppercase">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "event-img"
                      ? "Uploading..."
                      : "Upload Poster"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadAsset(f, "events", "event-img", (url) =>
                            setEventForm((p) => ({ ...p, image: url })),
                          );
                        }
                      }}
                    />
                  </label>
                  <input
                    value={eventForm.image}
                    onChange={(e) =>
                      setEventForm((p) => ({ ...p, image: e.target.value }))
                    }
                    className="min-w-[180px] flex-1 border border-ink bg-paper-light px-2.5 py-1.5 font-mono text-[11px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Save Event
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-teal">
                        {ev.status} · {ev.category} · {ev.date}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {ev.title}
                      </h4>
                      <p className="text-xs text-ink-muted">{ev.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("events", ev.id, () =>
                          refreshCmsList("events", setEvents),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {dispatchKind === "news" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="news"
                onImported={() => refreshCmsList("news", setNewsList)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "news",
                    {
                      ...newsForm,
                      body: splitLines(newsForm.body),
                      tags: splitComma(newsForm.tags),
                    },
                    () =>
                      setNewsForm({
                        code: "NEWS // 07",
                        title: "",
                        category: "Department",
                        newsType: "Department Dispatch",
                        dateLabel: "",
                        authorOrSource: "ECE Department Office",
                        summary: "",
                        body: "",
                        tags: "",
                      }),
                    () => refreshCmsList("news", setNewsList),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Publish Department News
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Dispatch Code (NEWS // 07)"
                    value={newsForm.code}
                    onChange={(e) =>
                      setNewsForm((p) => ({ ...p, code: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Date Label (May 2025)"
                    value={newsForm.dateLabel}
                    onChange={(e) =>
                      setNewsForm((p) => ({ ...p, dateLabel: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Headline"
                  value={newsForm.title}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={newsForm.category}
                    onChange={(e) =>
                      setNewsForm((p) => ({
                        ...p,
                        category: e.target.value as DepartmentNewsItem["category"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Department">Department</option>
                    <option value="Research">Research</option>
                    <option value="Academic">Academic</option>
                    <option value="Alumni & Careers">Alumni &amp; Careers</option>
                    <option value="Lab Notice">Lab Notice</option>
                  </select>
                  <input
                    required
                    placeholder="News Type (e.g. Grant Announcement)"
                    value={newsForm.newsType}
                    onChange={(e) =>
                      setNewsForm((p) => ({ ...p, newsType: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Source / Author"
                  value={newsForm.authorOrSource}
                  onChange={(e) =>
                    setNewsForm((p) => ({
                      ...p,
                      authorOrSource: e.target.value,
                    }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="One-line summary"
                  value={newsForm.summary}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Full article paragraphs (one paragraph per line)..."
                  value={newsForm.body}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, body: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <input
                  placeholder="Tags (comma separated)"
                  value={newsForm.tags}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, tags: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Publish News Article
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {newsList.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-cobalt">
                        {n.code} · {n.category} · {n.date}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {n.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("news", n.id, () =>
                          refreshCmsList("news", setNewsList),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {dispatchKind === "achievements" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="achievements"
                onImported={() => refreshCmsList("achievements", setAchievements)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "achievements",
                    achForm,
                    () =>
                      setAchForm({
                        title: "",
                        recipient: "",
                        category: "Research",
                        dateLabel: "",
                        summary: "",
                        tag: "Recognition",
                      }),
                    () => refreshCmsList("achievements", setAchievements),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Add Verified Achievement
                </h3>
                <input
                  required
                  placeholder="Achievement title"
                  value={achForm.title}
                  onChange={(e) =>
                    setAchForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Recipient / Team & Batch"
                  value={achForm.recipient}
                  onChange={(e) =>
                    setAchForm((p) => ({ ...p, recipient: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={achForm.category}
                    onChange={(e) =>
                      setAchForm((p) => ({
                        ...p,
                        category: e.target.value as AchievementItem["category"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Research">Research</option>
                    <option value="Competition">Competition</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Community">Community</option>
                  </select>
                  <input
                    required
                    placeholder="Date Label"
                    value={achForm.dateLabel}
                    onChange={(e) =>
                      setAchForm((p) => ({ ...p, dateLabel: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Badge Tag"
                    value={achForm.tag}
                    onChange={(e) =>
                      setAchForm((p) => ({ ...p, tag: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Summary..."
                  value={achForm.summary}
                  onChange={(e) =>
                    setAchForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Publish Achievement
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-orange">
                        {a.category} · {a.date} · {a.tag}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {a.title}
                      </h4>
                      <p className="text-xs text-ink-muted">{a.recipient}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("achievements", a.id, () =>
                          refreshCmsList("achievements", setAchievements),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {dispatchKind === "leadership" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="leadership"
                onImported={() => refreshCmsList("leadership", setLeadershipList)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitCmsCreate(
                      "leadership",
                      {
                        ...leadershipForm,
                        sortOrder: Number(leadershipForm.sortOrder) || 10,
                      },
                      () =>
                        setLeadershipForm({
                          stamp: "04 // MESSAGE",
                          roleTitle: "",
                          personName: "",
                          designation: "",
                          initials: "EC",
                          accentColor: "#1E6F68",
                          headline: "",
                          message: "",
                          signoff: "",
                          sortOrder: "4",
                        }),
                      () => refreshCmsList("leadership", setLeadershipList),
                    );
                  }}
                  className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
                >
                  <h3 className="font-serif text-2xl font-bold text-ink">
                    Add HoD / Faculty / Editorial Message
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Stamp (04 // MESSAGE)"
                      value={leadershipForm.stamp}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, stamp: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Role Title"
                      value={leadershipForm.roleTitle}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, roleTitle: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Person Name"
                      value={leadershipForm.personName}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, personName: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Designation"
                      value={leadershipForm.designation}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, designation: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    required
                    placeholder="Message Headline"
                    value={leadershipForm.headline}
                    onChange={(e) =>
                      setLeadershipForm((p) => ({ ...p, headline: e.target.value }))
                    }
                    className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Full message..."
                    value={leadershipForm.message}
                    onChange={(e) =>
                      setLeadershipForm((p) => ({ ...p, message: e.target.value }))
                    }
                    className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      required
                      placeholder="Sign-off line"
                      value={leadershipForm.signoff}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, signoff: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm sm:col-span-2"
                    />
                    <input
                      type="number"
                      placeholder="Order"
                      value={leadershipForm.sortOrder}
                      onChange={(e) =>
                        setLeadershipForm((p) => ({ ...p, sortOrder: e.target.value }))
                      }
                      className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingForm}
                    className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                  >
                    Publish Leadership Message
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-6">
                  {leadershipList.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-cobalt">
                          {m.stamp}
                        </span>
                        <h4 className="font-serif text-lg font-bold text-ink">
                          {m.personName} — {m.headline}
                        </h4>
                        <p className="text-xs text-ink-muted">{m.designation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCmsDelete("leadership", m.id, () =>
                            refreshCmsList("leadership", setLeadershipList),
                          )
                        }
                        className="border border-ink bg-warm-white p-2 text-red"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: PEOPLE · LABS · GALLERY · CAMPUS */}
      {activeTab === "directory" && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "people", label: `People & Alumni (${people.length})` },
                { id: "labs", label: `Faculty & Labs (${labs.length})` },
                { id: "gallery", label: `Gallery Photos (${gallery.length})` },
                {
                  id: "campus",
                  label: `Campus Stories (${campusStories.length})`,
                },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDirectoryKind(d.id)}
                className={`border-2 px-4 py-1.5 font-mono text-xs font-bold uppercase ${
                  directoryKind === d.id
                    ? "border-ink bg-theme-secondary text-theme-secondary-fg"
                    : "border-rule bg-warm-white text-ink"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {directoryKind === "people" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="people"
                onImported={() => refreshCmsList("people", setPeople)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "people",
                    {
                      ...personForm,
                      works: splitLines(personForm.works),
                      initials:
                        personForm.initials ||
                        personForm.name
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 3),
                    },
                    () =>
                      setPersonForm({
                        name: "",
                        role: "",
                        category: "Faculty",
                        batchOrLab: "",
                        bio: "",
                        works: "",
                        quote: "",
                        photoUrl: "",
                        initials: "",
                        avatarColor: "#1E6F68",
                      }),
                    () => refreshCmsList("people", setPeople),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Add Faculty / Alumni / Member
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Full Name"
                    value={personForm.name}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Role / Title"
                    value={personForm.role}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, role: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={personForm.category}
                    onChange={(e) =>
                      setPersonForm((p) => ({
                        ...p,
                        category: e.target.value as PersonProfile["category"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Faculty">Faculty</option>
                    <option value="Alumni">Alumni</option>
                    <option value="ECE-RNC Member">ECE-RNC Member</option>
                    <option value="Student">Student</option>
                  </select>
                  <input
                    required
                    placeholder="Batch or Lab"
                    value={personForm.batchOrLab}
                    onChange={(e) =>
                      setPersonForm((p) => ({
                        ...p,
                        batchOrLab: e.target.value,
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    maxLength={4}
                    placeholder="Initials (e.g. MK)"
                    value={personForm.initials}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, initials: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm uppercase"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Biography"
                  value={personForm.bio}
                  onChange={(e) =>
                    setPersonForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Key works / research (one per line)"
                  value={personForm.works}
                  onChange={(e) =>
                    setPersonForm((p) => ({ ...p, works: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <input
                  required
                  placeholder="Pull quote"
                  value={personForm.quote}
                  onChange={(e) =>
                    setPersonForm((p) => ({ ...p, quote: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold uppercase">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "person-photo"
                      ? "Uploading..."
                      : "Upload Portrait"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadAsset(f, "people", "person-photo", (url) =>
                            setPersonForm((p) => ({ ...p, photoUrl: url })),
                          );
                        }
                      }}
                    />
                  </label>
                  <input
                    placeholder="Optional Portrait URL"
                    value={personForm.photoUrl}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, photoUrl: e.target.value }))
                    }
                    className="min-w-[180px] flex-1 border border-ink bg-paper-light px-2.5 py-1.5 font-mono text-[11px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Save Person Profile
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {people.map((person) => (
                  <div
                    key={person.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-cobalt">
                        {person.category} · {person.batchOrLab}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {person.name}
                      </h4>
                      <p className="text-xs text-ink-muted">{person.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("people", person.id, () =>
                          refreshCmsList("people", setPeople),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {directoryKind === "labs" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="labs"
                onImported={() => refreshCmsList("labs", setLabs)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "labs",
                    {
                      ...labForm,
                      focusAreas: splitComma(labForm.focusAreas),
                      equipment: splitComma(labForm.equipment),
                    },
                    () =>
                      setLabForm({
                        code: "LAB // 05",
                        name: "",
                        leadFaculty: "",
                        focusAreas: "",
                        equipment: "",
                        summary: "",
                        recentWork: "",
                      }),
                    () => refreshCmsList("labs", setLabs),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Add Faculty Lab &amp; Equipment
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Lab Code (LAB // 05)"
                    value={labForm.code}
                    onChange={(e) =>
                      setLabForm((p) => ({ ...p, code: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Lead Faculty"
                    value={labForm.leadFaculty}
                    onChange={(e) =>
                      setLabForm((p) => ({ ...p, leadFaculty: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Lab Name"
                  value={labForm.name}
                  onChange={(e) =>
                    setLabForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <input
                  placeholder="Focus Areas (comma separated)"
                  value={labForm.focusAreas}
                  onChange={(e) =>
                    setLabForm((p) => ({ ...p, focusAreas: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <input
                  placeholder="Instruments / Equipment (comma separated)"
                  value={labForm.equipment}
                  onChange={(e) =>
                    setLabForm((p) => ({ ...p, equipment: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Lab overview..."
                  value={labForm.summary}
                  onChange={(e) =>
                    setLabForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Recent lab research highlight..."
                  value={labForm.recentWork}
                  onChange={(e) =>
                    setLabForm((p) => ({ ...p, recentWork: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Save Department Lab
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {labs.map((lab) => (
                  <div
                    key={lab.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-teal">
                        {lab.code} · {lab.leadFaculty}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {lab.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("labs", lab.id, () =>
                          refreshCmsList("labs", setLabs),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {directoryKind === "gallery" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="gallery"
                onImported={() => refreshCmsList("gallery", setGallery)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "gallery",
                    galleryForm,
                    () =>
                      setGalleryForm({
                        frameCode: "07A",
                        title: "",
                        caption: "",
                        photographer: teamUser.name,
                        dateLabel: "",
                        location: "",
                        exposure: "35mm Film Scan",
                        category: "Campus Life",
                        imageUrl: "",
                        alt: "",
                        aspect: "wide",
                      }),
                    () => refreshCmsList("gallery", setGallery),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Upload Photo to Film Strip Gallery
                </h3>
                <div className="border-2 border-dashed border-ink bg-paper p-4">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-theme-primary px-3 py-1.5 font-mono text-xs font-bold uppercase text-theme-primary-fg">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "gallery-photo"
                      ? "Uploading Photo..."
                      : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadAsset(f, "gallery", "gallery-photo", (url) =>
                            setGalleryForm((p) => ({ ...p, imageUrl: url })),
                          );
                        }
                      }}
                    />
                  </label>
                  <input
                    required
                    placeholder="Photo URL"
                    value={galleryForm.imageUrl}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    className="mt-2 w-full border border-ink bg-warm-white px-2.5 py-1.5 font-mono text-[11px]"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Frame Code (07A)"
                    value={galleryForm.frameCode}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        frameCode: e.target.value,
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Photo Title"
                    value={galleryForm.title}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, title: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Caption"
                  value={galleryForm.caption}
                  onChange={(e) =>
                    setGalleryForm((p) => ({ ...p, caption: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    placeholder="Photographer"
                    value={galleryForm.photographer}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        photographer: e.target.value,
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Date Label"
                    value={galleryForm.dateLabel}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        dateLabel: e.target.value,
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Location"
                    value={galleryForm.location}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, location: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Category (Campus Life, Labs...)"
                    value={galleryForm.category}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Alt Description"
                    value={galleryForm.alt}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, alt: e.target.value }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Add Gallery Photo
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {gallery.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-plum">
                        FRAME {g.frameCode} · {g.category} · {g.date}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {g.title}
                      </h4>
                      <p className="text-xs text-ink-muted">{g.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCmsDelete("gallery", g.id, () =>
                          refreshCmsList("gallery", setGallery),
                        )
                      }
                      className="border border-ink bg-warm-white p-2 text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {directoryKind === "campus" && (
            <div className="space-y-6">
              <SheetUploadPanel
                resource="campus"
                onImported={() => refreshCmsList("campus", setCampusStories)}
                onStatus={setStatusBanner}
              />
              <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCmsCreate(
                    "campus",
                    {
                      ...campusForm,
                      body: splitLines(campusForm.body),
                      tags: splitComma(campusForm.tags),
                    },
                    () =>
                      setCampusForm({
                        title: "",
                        dek: "",
                        zoneId: "department",
                        category: "Campus Life",
                        authorName: teamUser.name,
                        authorRole: teamUser.affiliation,
                        publishedDate: "",
                        heroImage: "/images/gallery-campus-dawn.svg",
                        heroCredit: "ECE-RNC Media",
                        heroAlt: "Campus life photograph",
                        pullQuote: "",
                        tags: "",
                        body: "",
                      }),
                    () => refreshCmsList("campus", setCampusStories),
                  );
                }}
                className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-retro lg:col-span-6"
              >
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Publish Standalone Campus Life Story
                </h3>
                <input
                  required
                  placeholder="Story Headline"
                  value={campusForm.title}
                  onChange={(e) =>
                    setCampusForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Summary dek"
                  value={campusForm.dek}
                  onChange={(e) =>
                    setCampusForm((p) => ({ ...p, dek: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={campusForm.zoneId}
                    onChange={(e) =>
                      setCampusForm((p) => ({
                        ...p,
                        zoneId: e.target.value as CampusStory["zoneId"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="floor2">2nd Floor ECE Block</option>
                    <option value="whiteboard">Wall Whiteboard</option>
                    <option value="canteen">Canteen &amp; Night Desk</option>
                    <option value="department">Department Commons</option>
                  </select>
                  <select
                    value={campusForm.category}
                    onChange={(e) =>
                      setCampusForm((p) => ({
                        ...p,
                        category: e.target.value as CampusStory["category"],
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  >
                    <option value="Campus Life">Campus Life</option>
                    <option value="Department">Department</option>
                    <option value="Hostel & Labs">Hostel &amp; Labs</option>
                    <option value="Culture">Culture</option>
                  </select>
                  <input
                    required
                    placeholder="Date Label (May 2025)"
                    value={campusForm.publishedDate}
                    onChange={(e) =>
                      setCampusForm((p) => ({
                        ...p,
                        publishedDate: e.target.value,
                      }))
                    }
                    className="border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold uppercase">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "campus-hero"
                      ? "Uploading..."
                      : "Upload Story Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadAsset(f, "campus", "campus-hero", (url) =>
                            setCampusForm((p) => ({ ...p, heroImage: url })),
                          );
                        }
                      }}
                    />
                  </label>
                  <input
                    value={campusForm.heroImage}
                    onChange={(e) =>
                      setCampusForm((p) => ({ ...p, heroImage: e.target.value }))
                    }
                    className="min-w-[180px] flex-1 border border-ink bg-paper-light px-2.5 py-1.5 font-mono text-[11px]"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="Story body paragraphs (one per line)..."
                  value={campusForm.body}
                  onChange={(e) =>
                    setCampusForm((p) => ({ ...p, body: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light p-3 text-sm"
                />
                <input
                  placeholder="Optional pull quote"
                  value={campusForm.pullQuote}
                  onChange={(e) =>
                    setCampusForm((p) => ({ ...p, pullQuote: e.target.value }))
                  }
                  className="w-full border-2 border-ink bg-paper-light px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={savingForm}
                  className="border-2 border-ink bg-theme-primary px-5 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
                >
                  Publish Campus Story
                </button>
              </form>

              <div className="space-y-3 lg:col-span-6">
                {campusStories.map((cs) => (
                  <div
                    key={cs.slug}
                    className="flex items-start justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-teal">
                        {cs.category} · {cs.publishedDate}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-ink">
                        {cs.title}
                      </h4>
                    </div>
                    {cs.id && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCmsDelete("campus", cs.id!, () =>
                            refreshCmsList("campus", setCampusStories),
                          )
                        }
                        className="border border-ink bg-warm-white p-2 text-red"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 5: LOGIN ACCESS REQUESTS & EDITORIAL TEAM (ADMIN ONLY) */}
      {activeTab === "team" && teamUser.role === "admin" && (
        <section className="space-y-8">
          <div className="border-2 border-ink bg-warm-white p-6 shadow-retro">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  Pending Login Access Requests ({pendingAccessCount})
                </h2>
                <p className="text-xs text-ink-muted">
                  Editorial team members submit login requests from{" "}
                  <code className="bg-paper px-1 font-mono">/admin/login</code>. Until
                  approved here, signing in shows that their request is pending.
                </p>
              </div>
            </div>

            {pendingAccessCount === 0 ? (
              <p className="mt-4 font-mono text-xs uppercase text-ink-muted">
                No pending editorial access requests right now.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {teamUsers
                  .filter((u) => u.approvalStatus === "pending")
                  .map((u) => (
                    <div
                      key={u.id}
                      className="flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-paper p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="border border-ink bg-mustard px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                            PENDING APPROVAL
                          </span>
                          <span className="border border-ink bg-paper-deep px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                            {u.authProvider === "google" ? "GOOGLE SSO" : "PASSWORD"}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-ink-muted">
                            {u.affiliation}
                          </span>
                        </div>
                        <p className="font-serif text-xl font-bold text-ink">
                          {u.name}
                        </p>
                        <p className="font-mono text-xs text-ink-muted">{u.email}</p>
                        {u.requestNote && (
                          <p className="text-xs italic text-ink">
                            Note: &ldquo;{u.requestNote}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleUserAdminAction(u, "approve")}
                          className="inline-flex items-center gap-1.5 border-2 border-ink bg-teal px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white hover:bg-ink disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve Login
                        </button>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleUserAdminAction(u, "reject")}
                          className="inline-flex items-center gap-1.5 border-2 border-ink bg-red px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white hover:bg-ink disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-2xl font-bold text-ink">
              Editorial Team Directory (
              {teamUsers.filter((u) => u.approvalStatus !== "pending").length})
            </h3>
            {teamUsers
              .filter((u) => u.approvalStatus !== "pending")
              .map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-paper-light p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`border border-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          u.role === "admin"
                            ? "bg-theme-primary text-theme-primary-fg"
                            : "bg-theme-secondary text-theme-secondary-fg"
                        }`}
                      >
                        {u.role}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-ink-muted">
                        {u.approvalStatus === "rejected"
                          ? "Declined"
                          : u.isActive
                            ? "Active"
                            : "Suspended"}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-lg font-bold text-ink">
                      {u.name}
                    </p>
                    <p className="font-mono text-xs text-ink-muted">
                      {u.email} · {u.affiliation}
                    </p>
                  </div>

                  {u.role === "admin" ? (
                    <span className="inline-flex items-center gap-1 border border-ink bg-paper px-3 py-1 font-mono text-[10px] font-bold uppercase text-ink-muted">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Locked in DB
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        handleUserAdminAction(
                          u,
                          u.approvalStatus === "rejected" || !u.isActive
                            ? "activate"
                            : "suspend",
                        )
                      }
                      className={`border-2 border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                        u.isActive && u.approvalStatus === "approved"
                          ? "bg-warm-white text-red hover:bg-red hover:text-warm-white"
                          : "bg-teal text-warm-white"
                      }`}
                    >
                      {u.isActive && u.approvalStatus === "approved"
                        ? "Suspend Access"
                        : "Approve / Activate"}
                    </button>
                  )}
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
