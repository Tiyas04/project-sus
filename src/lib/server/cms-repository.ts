import "server-only";
import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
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
  Story,
  UnverifiedSubmission,
} from "@/types/editorial";
import { getSupabaseAdmin } from "./supabase";
import { hashPassword } from "./jwt-auth";

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `item-${crypto.randomUUID().slice(0, 6)}`;
}

// ---------- PUBLIC READS (Backend Only — Supabase PostgreSQL) ----------

export async function getPublicIssues(): Promise<IssueEdition[]> {
  "use cache";
  cacheTag("cms-issues");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("issues")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] issues error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    issueNumber: row.issue_number,
    volume: row.volume,
    title: row.title,
    subtitle: row.subtitle,
    theme: row.theme,
    publishedDate: row.published_date,
    seasonLabel: row.season_label,
    pageCount: row.page_count,
    pdfUrl: row.pdf_url,
    pdfFileSize: row.pdf_file_size,
    coverImage: row.cover_image,
    coverAccent: row.cover_accent,
    editorsNote: row.editors_note,
    editorName: row.editor_name,
    featuredStorySlugs: [],
    highlights: row.highlights ?? [],
    status: "Published",
  }));
}

export async function getPublicIssueBySlug(slug: string): Promise<IssueEdition | undefined> {
  const list = await getPublicIssues();
  return list.find((i) => i.slug === slug);
}

export async function getPublicCampusStories(): Promise<CampusStory[]> {
  "use cache";
  cacheTag("cms-campus");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("campus_stories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] campus_stories error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    zoneId: row.zone_id,
    category: row.category,
    authorName: row.author_name,
    authorRole: row.author_role,
    publishedDate: row.published_date,
    readingTime: row.reading_time,
    heroImage: row.hero_image,
    heroCredit: row.hero_credit,
    heroAlt: row.hero_alt,
    pullQuote: row.pull_quote ?? undefined,
    tags: row.tags ?? [],
    body: row.body ?? [],
  }));
}

export async function getPublicCampusStoryBySlug(
  slug: string,
): Promise<CampusStory | undefined> {
  const list = await getPublicCampusStories();
  return list.find((s) => s.slug === slug);
}

export async function getPublicDepartmentNews(): Promise<DepartmentNewsItem[]> {
  "use cache";
  cacheTag("cms-news");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("department_news")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] department_news error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    category: row.category,
    date: row.date_label,
    authorOrSource: row.author_or_source,
    readTime: row.read_time,
    summary: row.summary,
    body: row.body ?? [],
    tags: row.tags ?? [],
  }));
}

export async function getPublicNewsBySlug(
  slug: string,
): Promise<DepartmentNewsItem | undefined> {
  const list = await getPublicDepartmentNews();
  return list.find((n) => n.slug === slug);
}

export async function getPublicEvents(): Promise<CampusEvent[]> {
  "use cache";
  cacheTag("cms-events");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] events error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    date: row.event_date,
    location: row.location,
    category: row.category,
    description: row.description,
    highlights: row.highlights ?? [],
    image: row.image,
    status: row.status,
  }));
}

export async function getPublicPeople(): Promise<PersonProfile[]> {
  "use cache";
  cacheTag("cms-people");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("people")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] people error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    category: row.category,
    batchOrLab: row.batch_or_lab,
    bio: row.bio,
    works: row.works ?? [],
    quote: row.quote,
    photoUrl: row.photo_url || undefined,
    avatarColor: row.avatar_color,
    initials: row.initials,
    consentVerified: row.consent_verified,
  }));
}

export async function getPublicLabs(): Promise<DepartmentLab[]> {
  "use cache";
  cacheTag("cms-labs");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("labs")
    .select("*")
    .order("created_at", { ascending: true });

  if (error || !data) {
    if (error) console.error("[cms-repository] labs error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    leadFaculty: row.lead_faculty,
    focusAreas: row.focus_areas ?? [],
    equipment: row.equipment ?? [],
    summary: row.summary,
    recentWork: row.recent_work,
  }));
}

export async function getPublicAchievements(): Promise<AchievementItem[]> {
  "use cache";
  cacheTag("cms-achievements");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("achievements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] achievements error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    recipient: row.recipient,
    category: row.category,
    date: row.date_label,
    summary: row.summary,
    tag: row.tag,
  }));
}

export async function getPublicGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag("cms-gallery");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("gallery_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] gallery_items error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    frameCode: row.frame_code,
    title: row.title,
    caption: row.caption,
    photographer: row.photographer,
    date: row.date_label,
    location: row.location,
    exposure: row.exposure,
    category: row.category,
    image: row.image_url,
    alt: row.alt,
    aspect: row.aspect,
  }));
}

export async function getPublicLeadershipMessages(): Promise<LeadershipMessage[]> {
  "use cache";
  cacheTag("cms-leadership");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("leadership_messages")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    if (error) console.error("[cms-repository] leadership_messages error:", error.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    stamp: row.stamp,
    roleTitle: row.role_title,
    personName: row.person_name,
    designation: row.designation,
    initials: row.initials,
    accentColor: row.accent_color,
    headline: row.headline,
    message: row.message,
    signoff: row.signoff,
  }));
}

export async function getPublicStories(): Promise<Story[]> {
  "use cache";
  cacheTag("cms-stories");
  cacheTag("published-stories");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("stories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("[cms-repository] stories error:", error.message);
    return [];
  }

  return data.map((row) => ({
    slug: row.slug,
    issueSlug: row.issue_slug,
    title: row.title,
    dek: row.dek,
    section: row.section,
    topicSlug: row.topic_slug,
    authorName: row.author_name,
    authorRole: row.author_role,
    publishedDate: row.published_date,
    readingTime: row.reading_time,
    heroImage: row.hero_image,
    heroCredit: row.hero_credit,
    heroAlt: row.hero_alt,
    pullQuote: row.pull_quote ?? undefined,
    tags: row.tags ?? [],
    featured: Boolean(row.featured),
    isLabResearch: Boolean(row.is_lab_research),
    labId: row.lab_id ?? undefined,
    body: row.body ?? [],
    status: row.status,
  }));
}

export async function getPublicStoryBySlug(slug: string): Promise<Story | undefined> {
  const all = await getPublicStories();
  return all.find((s) => s.slug === slug);
}

export async function getPublicStoriesByTopic(topicSlug: string): Promise<Story[]> {
  const all = await getPublicStories();
  return all.filter((s) => s.topicSlug === topicSlug);
}

export async function getPublicStoriesByIssue(issueSlug: string): Promise<Story[]> {
  const all = await getPublicStories();
  return all.filter((s) => s.issueSlug === issueSlug);
}

// ---------- PUBLIC UNVERIFIED SUBMISSIONS ----------

export async function createUnverifiedSubmission(input: {
  submissionType: UnverifiedSubmission["submissionType"];
  category: string;
  newsType?: string;
  title: string;
  dek: string;
  body: string;
  pullQuote?: string;
  recipientOrSubject?: string;
  submitterName: string;
  submitterContact: string;
  submitterAffiliation: string;
  attachmentUrl?: string;
}): Promise<{ data: UnverifiedSubmission | null; error?: string }> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    return {
      data: null,
      error: "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    };
  }

  const { data, error } = await sb
    .from("unverified_submissions")
    .insert({
      submission_type: input.submissionType,
      category: input.category,
      news_type: input.newsType || null,
      title: input.title,
      dek: input.dek,
      body: input.body,
      pull_quote: input.pullQuote || null,
      recipient_or_subject: input.recipientOrSubject || null,
      submitter_name: input.submitterName,
      submitter_contact: input.submitterContact,
      submitter_affiliation: input.submitterAffiliation,
      attachment_url: input.attachmentUrl || null,
      status: "Unverified",
    })
    .select("*")
    .single();

  if (error || !data) {
    return { data: null, error: error?.message || "Failed to store submission." };
  }

  return {
    data: mapSubmissionRow(data),
  };
}

function mapSubmissionRow(row: Record<string, unknown>): UnverifiedSubmission {
  return {
    id: String(row.id),
    submissionType: row.submission_type as UnverifiedSubmission["submissionType"],
    category: String(row.category),
    newsType: row.news_type ? String(row.news_type) : undefined,
    title: String(row.title),
    dek: String(row.dek),
    body: String(row.body),
    pullQuote: row.pull_quote ? String(row.pull_quote) : undefined,
    recipientOrSubject: row.recipient_or_subject
      ? String(row.recipient_or_subject)
      : undefined,
    submitterName: String(row.submitter_name),
    submitterContact: String(row.submitter_contact),
    submitterAffiliation: String(row.submitter_affiliation),
    attachmentUrl: row.attachment_url ? String(row.attachment_url) : undefined,
    status: row.status as UnverifiedSubmission["status"],
    reviewerNote: row.reviewer_note ? String(row.reviewer_note) : undefined,
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : undefined,
    createdAt: String(row.created_at),
    reviewedAt: row.reviewed_at ? String(row.reviewed_at) : undefined,
  };
}

export async function listAllSubmissions(): Promise<UnverifiedSubmission[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("unverified_submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapSubmissionRow);
}

export async function verifyAndPublishSubmission(
  submissionId: string,
  action: "approve" | "reject",
  reviewerId: string,
  reviewerNote?: string,
): Promise<{ submission?: UnverifiedSubmission; error?: string; publishedTag?: string }> {
  const sb = getSupabaseAdmin();
  if (!sb) return { error: "Supabase is not configured." };

  const { data: existing, error: fetchErr } = await sb
    .from("unverified_submissions")
    .select("*")
    .eq("id", submissionId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return { error: "Submission not found." };
  }

  let publishedTag: string | undefined;

  if (action === "approve") {
    const dateLabel = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "2-digit",
      year: "numeric",
    });
    const paragraphs = String(existing.body)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (existing.submission_type === "achievement_nomination") {
      const allowedAchCats = ["Research", "Competition", "Hardware", "Community"];
      const cat = allowedAchCats.includes(existing.category)
        ? existing.category
        : "Community";
      const { error: insErr } = await sb.from("achievements").insert({
        title: existing.title,
        recipient: existing.recipient_or_subject || existing.submitter_name,
        category: cat,
        date_label: dateLabel,
        summary: existing.dek,
        tag: existing.news_type || "Nomination",
      });
      if (insErr) return { error: insErr.message };
      publishedTag = "cms-achievements";
    } else if (existing.submission_type === "campus_story") {
      const allowedCampusCats = ["Campus Life", "Department", "Hostel & Labs", "Culture"];
      const cat = allowedCampusCats.includes(existing.category)
        ? existing.category
        : "Campus Life";
      const wordCount = String(existing.body).split(/\s+/).filter(Boolean).length;
      const readMins = Math.max(1, Math.ceil(wordCount / 180));
      const { error: insErr } = await sb.from("campus_stories").insert({
        slug: `${slugify(existing.title)}-${String(existing.id).slice(0, 5)}`,
        title: existing.title,
        dek: existing.dek,
        zone_id: "department",
        category: cat,
        author_name: existing.submitter_name,
        author_role: existing.submitter_affiliation,
        published_date: dateLabel,
        reading_time: `${readMins} min read`,
        hero_image: existing.attachment_url || "/images/gallery-campus-dawn.svg",
        hero_credit: `Submitted by ${existing.submitter_name}`,
        hero_alt: `${existing.title} campus illustration`,
        pull_quote: existing.pull_quote,
        tags: [cat, "Community"],
        body: paragraphs.length > 0 ? paragraphs : [existing.body],
      });
      if (insErr) return { error: insErr.message };
      publishedTag = "cms-campus";
    } else {
      // department_news or report
      const allowedNewsCats = [
        "Department",
        "Research",
        "Academic",
        "Alumni & Careers",
        "Lab Notice",
      ];
      const cat = allowedNewsCats.includes(existing.category)
        ? existing.category
        : "Department";
      const wordCount = String(existing.body).split(/\s+/).filter(Boolean).length;
      const readMins = Math.max(1, Math.ceil(wordCount / 180));
      const { error: insErr } = await sb.from("department_news").insert({
        slug: `${slugify(existing.title)}-${String(existing.id).slice(0, 5)}`,
        code: `NEWS // ${(existing.news_type || "DISPATCH").toUpperCase().slice(0, 12)}`,
        title: existing.title,
        category: cat,
        news_type: existing.news_type || "Community Report",
        date_label: dateLabel,
        author_or_source: `${existing.submitter_name} (${existing.submitter_affiliation})`,
        read_time: `${readMins} min read`,
        summary: existing.dek,
        body: paragraphs.length > 0 ? paragraphs : [existing.body],
        tags: [cat, existing.news_type || "Report"],
      });
      if (insErr) return { error: insErr.message };
      publishedTag = "cms-news";
    }
  }

  const { data: updated, error: updErr } = await sb
    .from("unverified_submissions")
    .update({
      status: action === "approve" ? "Approved" : "Rejected",
      reviewer_note: reviewerNote || null,
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", submissionId)
    .select("*")
    .single();

  if (updErr || !updated) {
    return { error: updErr?.message || "Failed to update submission status." };
  }

  return { submission: mapSubmissionRow(updated), publishedTag };
}

// ---------- ADMIN-ONLY STUDENT BODY USER & LOGIN ACCESS REQUEST MANAGEMENT ----------

function normalizeApprovalStatus(val: unknown): EditorialUser["approvalStatus"] {
  if (val === "pending" || val === "rejected" || val === "approved") return val;
  return "approved";
}

export async function listEditorialUsers(): Promise<EditorialUser[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return [];

  const { data, error } = await sb
    .from("editorial_users")
    .select(
      "id, name, email, affiliation, role, auth_provider, approval_status, request_note, is_active, created_at",
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    affiliation: row.affiliation,
    role: row.role === "admin" ? "admin" : "student_body",
    authProvider: row.auth_provider || "password",
    approvalStatus: normalizeApprovalStatus(row.approval_status),
    requestNote: row.request_note ?? undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));
}

export async function createEditorialAccessRequest(input: {
  name: string;
  email: string;
  affiliation: string;
  password: string;
  requestNote?: string;
}): Promise<{ user?: EditorialUser; statusCode?: number; error?: string }> {
  const sb = getSupabaseAdmin();
  if (!sb) return { statusCode: 503, error: "Supabase is not configured." };

  const normalizedEmail = input.email.toLowerCase();
  const { data: existing } = await sb
    .from("editorial_users")
    .select("id, role, approval_status, is_active")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existing) {
    if (existing.approval_status === "pending") {
      return {
        statusCode: 409,
        error: "Your login access request is already pending admin approval.",
      };
    }
    if (existing.approval_status === "approved" && existing.is_active) {
      return {
        statusCode: 409,
        error: "This account is already approved. Please sign in directly.",
      };
    }
    if (existing.role === "admin") {
      return {
        statusCode: 403,
        error: "Admin accounts cannot be modified via public access requests.",
      };
    }
    // Re-submit rejected/deactivated student_body access request
    const { hash, salt } = hashPassword(input.password);
    const { data: updated, error: updErr } = await sb
      .from("editorial_users")
      .update({
        name: input.name,
        affiliation: input.affiliation,
        password_hash: hash,
        password_salt: salt,
        request_note: input.requestNote || null,
        approval_status: "pending",
        is_active: false,
      })
      .eq("id", existing.id)
      .select(
        "id, name, email, affiliation, role, approval_status, request_note, is_active, created_at",
      )
      .single();

    if (updErr || !updated) {
      return { statusCode: 500, error: updErr?.message || "Unable to submit request." };
    }
    return {
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        affiliation: updated.affiliation,
        role: "student_body",
        approvalStatus: "pending",
        requestNote: updated.request_note ?? undefined,
        isActive: updated.is_active,
        createdAt: updated.created_at,
      },
    };
  }

  const { hash, salt } = hashPassword(input.password);
  const { data, error } = await sb
    .from("editorial_users")
    .insert({
      name: input.name,
      email: normalizedEmail,
      affiliation: input.affiliation,
      password_hash: hash,
      password_salt: salt,
      // Always starts pending student_body until an Admin approves
      role: "student_body",
      approval_status: "pending",
      request_note: input.requestNote || null,
      is_active: false,
    })
    .select(
      "id, name, email, affiliation, role, approval_status, request_note, is_active, created_at",
    )
    .single();

  if (error || !data) {
    return {
      statusCode: 400,
      error: error?.message || "Could not submit editorial login request.",
    };
  }

  return {
    user: {
      id: data.id,
      name: data.name,
      email: data.email,
      affiliation: data.affiliation,
      role: "student_body",
      approvalStatus: "pending",
      requestNote: data.request_note ?? undefined,
      isActive: data.is_active,
      createdAt: data.created_at,
    },
  };
}

export async function createStudentBodyUser(input: {
  name: string;
  email: string;
  affiliation: string;
  password: string;
  createdByAdminId: string;
}): Promise<{ user?: EditorialUser; error?: string }> {
  const sb = getSupabaseAdmin();
  if (!sb) return { error: "Supabase is not configured." };

  const { hash, salt } = hashPassword(input.password);
  const { data, error } = await sb
    .from("editorial_users")
    .insert({
      name: input.name,
      email: input.email.toLowerCase(),
      affiliation: input.affiliation,
      password_hash: hash,
      password_salt: salt,
      // Admin role can only be altered directly in the database; API creates student_body only
      role: "student_body",
      approval_status: "approved",
      is_active: true,
      created_by: input.createdByAdminId,
      approved_by: input.createdByAdminId,
      approved_at: new Date().toISOString(),
    })
    .select(
      "id, name, email, affiliation, role, approval_status, request_note, is_active, created_at",
    )
    .single();

  if (error || !data) {
    return { error: error?.message || "Could not create student body account." };
  }

  return {
    user: {
      id: data.id,
      name: data.name,
      email: data.email,
      affiliation: data.affiliation,
      role: "student_body",
      approvalStatus: "approved",
      requestNote: data.request_note ?? undefined,
      isActive: data.is_active,
      createdAt: data.created_at,
    },
  };
}
