import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  cmsAchievementSchema,
  cmsCampusSchema,
  cmsEventSchema,
  cmsGallerySchema,
  cmsIssueSchema,
  cmsLabSchema,
  cmsLeadershipSchema,
  cmsNewsSchema,
  cmsPersonSchema,
} from "@/lib/validation/forms";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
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
  slugify,
} from "@/lib/server/cms-repository";

type CmsResource =
  | "events"
  | "issues"
  | "people"
  | "labs"
  | "gallery"
  | "campus"
  | "news"
  | "achievements"
  | "leadership";

const RESOURCE_META: Record<
  CmsResource,
  { table: string; tag: string; path: string }
> = {
  events: { table: "events", tag: "cms-events", path: "/events" },
  issues: { table: "issues", tag: "cms-issues", path: "/newsletter" },
  people: { table: "people", tag: "cms-people", path: "/people" },
  labs: { table: "labs", tag: "cms-labs", path: "/research" },
  gallery: { table: "gallery_items", tag: "cms-gallery", path: "/gallery" },
  campus: { table: "campus_stories", tag: "cms-campus", path: "/campus" },
  news: { table: "department_news", tag: "cms-news", path: "/news" },
  achievements: { table: "achievements", tag: "cms-achievements", path: "/achievements" },
  leadership: { table: "leadership_messages", tag: "cms-leadership", path: "/" },
};

function isCmsResource(val: string): val is CmsResource {
  return val in RESOURCE_META;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  if (!isCmsResource(resource)) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }

  switch (resource) {
    case "events":
      return NextResponse.json({ items: await getPublicEvents() });
    case "issues":
      return NextResponse.json({ items: await getPublicIssues() });
    case "people":
      return NextResponse.json({ items: await getPublicPeople() });
    case "labs":
      return NextResponse.json({ items: await getPublicLabs() });
    case "gallery":
      return NextResponse.json({ items: await getPublicGallery() });
    case "campus":
      return NextResponse.json({ items: await getPublicCampusStories() });
    case "news":
      return NextResponse.json({ items: await getPublicDepartmentNews() });
    case "achievements":
      return NextResponse.json({ items: await getPublicAchievements() });
    case "leadership":
      return NextResponse.json({ items: await getPublicLeadershipMessages() });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Admin or Student Body authentication required." },
      { status: 401 },
    );
  }

  const { resource } = await context.params;
  if (!isCmsResource(resource)) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add credentials in .env.local." },
      { status: 503 },
    );
  }

  try {
    const json = await request.json();
    let row: Record<string, unknown> | null = null;

    if (resource === "events") {
      const p = cmsEventSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        title: p.data.title,
        event_date: p.data.eventDate,
        location: p.data.location,
        category: p.data.category,
        description: p.data.description,
        highlights: p.data.highlights,
        image: p.data.image,
        status: p.data.status,
      };
    } else if (resource === "issues") {
      const p = cmsIssueSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        slug: `${slugify(p.data.issueNumber)}-${slugify(p.data.title)}`,
        issue_number: p.data.issueNumber,
        volume: p.data.volume,
        title: p.data.title,
        subtitle: p.data.subtitle,
        theme: p.data.theme,
        published_date: p.data.publishedDate,
        season_label: p.data.seasonLabel,
        page_count: p.data.pageCount,
        pdf_url: p.data.pdfUrl,
        cover_image: p.data.coverImage,
        editors_note: p.data.editorsNote,
        editor_name: p.data.editorName,
        highlights: p.data.highlights,
      };
    } else if (resource === "people") {
      const p = cmsPersonSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        name: p.data.name,
        role: p.data.role,
        category: p.data.category,
        batch_or_lab: p.data.batchOrLab,
        bio: p.data.bio,
        works: p.data.works,
        quote: p.data.quote,
        photo_url: p.data.photoUrl || null,
        initials: p.data.initials.toUpperCase(),
        avatar_color: p.data.avatarColor,
      };
    } else if (resource === "labs") {
      const p = cmsLabSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        code: p.data.code,
        name: p.data.name,
        lead_faculty: p.data.leadFaculty,
        focus_areas: p.data.focusAreas,
        equipment: p.data.equipment,
        summary: p.data.summary,
        recent_work: p.data.recentWork,
      };
    } else if (resource === "gallery") {
      const p = cmsGallerySchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        frame_code: p.data.frameCode,
        title: p.data.title,
        caption: p.data.caption,
        photographer: p.data.photographer,
        date_label: p.data.dateLabel,
        location: p.data.location,
        exposure: p.data.exposure,
        category: p.data.category,
        image_url: p.data.imageUrl,
        alt: p.data.alt,
        aspect: p.data.aspect,
      };
    } else if (resource === "campus") {
      const p = cmsCampusSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        slug: `${slugify(p.data.title)}-${Date.now().toString().slice(-4)}`,
        title: p.data.title,
        dek: p.data.dek,
        zone_id: p.data.zoneId,
        category: p.data.category,
        author_name: p.data.authorName,
        author_role: p.data.authorRole,
        published_date: p.data.publishedDate,
        hero_image: p.data.heroImage,
        hero_credit: p.data.heroCredit,
        hero_alt: p.data.heroAlt,
        pull_quote: p.data.pullQuote || null,
        tags: p.data.tags,
        body: p.data.body,
      };
    } else if (resource === "news") {
      const p = cmsNewsSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        slug: `${slugify(p.data.title)}-${Date.now().toString().slice(-4)}`,
        code: p.data.code,
        title: p.data.title,
        category: p.data.category,
        news_type: p.data.newsType,
        date_label: p.data.dateLabel,
        author_or_source: p.data.authorOrSource,
        summary: p.data.summary,
        body: p.data.body,
        tags: p.data.tags,
      };
    } else if (resource === "achievements") {
      const p = cmsAchievementSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        title: p.data.title,
        recipient: p.data.recipient,
        category: p.data.category,
        date_label: p.data.dateLabel,
        summary: p.data.summary,
        tag: p.data.tag,
      };
    } else if (resource === "leadership") {
      const p = cmsLeadershipSchema.safeParse(json);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
      row = {
        stamp: p.data.stamp,
        role_title: p.data.roleTitle,
        person_name: p.data.personName,
        designation: p.data.designation,
        initials: p.data.initials.toUpperCase(),
        accent_color: p.data.accentColor,
        headline: p.data.headline,
        message: p.data.message,
        signoff: p.data.signoff,
        sort_order: p.data.sortOrder,
      };
    }

    const meta = RESOURCE_META[resource];
    const { data, error } = await supabase.from(meta.table).insert(row!).select("*").single();
    if (error || !data) {
      return NextResponse.json({ error: error?.message || "Insert failed." }, { status: 400 });
    }

    revalidateTag(meta.tag, "max");
    revalidatePath("/");
    revalidatePath(meta.path);

    return NextResponse.json({ item: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { resource } = await context.params;
  if (!isCmsResource(resource)) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id query parameter." }, { status: 400 });
  }

  const meta = RESOURCE_META[resource];
  const { error } = await supabase.from(meta.table).delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag(meta.tag, "max");
  revalidatePath("/");
  revalidatePath(meta.path);

  return NextResponse.json({ deleted: id });
}
