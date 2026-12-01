import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import {
  normalizeSheetRowForResource,
  type SheetResourceKey,
} from "@/lib/cms/sheet-templates";
import { slugify } from "@/lib/server/cms-repository";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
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

const RESOURCE_META: Record<
  SheetResourceKey,
  { table: string; tag: string; path: string; upsertCol?: string }
> = {
  events: { table: "events", tag: "cms-events", path: "/events" },
  issues: { table: "issues", tag: "cms-issues", path: "/newsletter", upsertCol: "slug" },
  people: { table: "people", tag: "cms-people", path: "/people" },
  labs: { table: "labs", tag: "cms-labs", path: "/research", upsertCol: "code" },
  gallery: { table: "gallery_items", tag: "cms-gallery", path: "/gallery" },
  campus: {
    table: "campus_stories",
    tag: "cms-campus",
    path: "/campus",
    upsertCol: "slug",
  },
  news: { table: "department_news", tag: "cms-news", path: "/news", upsertCol: "slug" },
  achievements: {
    table: "achievements",
    tag: "cms-achievements",
    path: "/achievements",
  },
  leadership: {
    table: "leadership_messages",
    tag: "cms-leadership",
    path: "/",
    upsertCol: "stamp",
  },
};

function isSheetResource(val: string): val is SheetResourceKey {
  return val in RESOURCE_META;
}

function buildDbRow(
  resource: SheetResourceKey,
  rawRow: Record<string, unknown>,
  rowIndex: number,
): { row?: Record<string, unknown>; error?: string } {
  const normalized = normalizeSheetRowForResource(resource, rawRow);

  if (resource === "events") {
    const p = cmsEventSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
        title: p.data.title,
        event_date: p.data.eventDate,
        location: p.data.location,
        category: p.data.category,
        description: p.data.description,
        highlights: p.data.highlights,
        image: p.data.image,
        status: p.data.status,
      },
    };
  }
  if (resource === "issues") {
    const p = cmsIssueSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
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
      },
    };
  }
  if (resource === "people") {
    const p = cmsPersonSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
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
      },
    };
  }
  if (resource === "labs") {
    const p = cmsLabSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
        code: p.data.code,
        name: p.data.name,
        lead_faculty: p.data.leadFaculty,
        focus_areas: p.data.focusAreas,
        equipment: p.data.equipment,
        summary: p.data.summary,
        recent_work: p.data.recentWork,
      },
    };
  }
  if (resource === "gallery") {
    const p = cmsGallerySchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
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
      },
    };
  }
  if (resource === "campus") {
    const p = cmsCampusSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
        slug: slugify(p.data.title),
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
      },
    };
  }
  if (resource === "news") {
    const p = cmsNewsSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
        slug: slugify(p.data.title),
        code: p.data.code,
        title: p.data.title,
        category: p.data.category,
        news_type: p.data.newsType,
        date_label: p.data.dateLabel,
        author_or_source: p.data.authorOrSource,
        summary: p.data.summary,
        body: p.data.body,
        tags: p.data.tags,
      },
    };
  }
  if (resource === "achievements") {
    const p = cmsAchievementSchema.safeParse(normalized);
    if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
    return {
      row: {
        title: p.data.title,
        recipient: p.data.recipient,
        category: p.data.category,
        date_label: p.data.dateLabel,
        summary: p.data.summary,
        tag: p.data.tag,
      },
    };
  }

  const p = cmsLeadershipSchema.safeParse(normalized);
  if (!p.success) return { error: `Row ${rowIndex + 1}: ${p.error.issues[0]?.message}` };
  return {
    row: {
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
    },
  };
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Approved Admin or Editorial Team login required." },
      { status: 401 },
    );
  }

  const { resource } = await context.params;
  if (!isSheetResource(resource)) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured in .env." },
      { status: 503 },
    );
  }

  try {
    let rawRows: Record<string, unknown>[] = [];
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No sheet file provided." }, { status: 400 });
      }
      const buf = await file.arrayBuffer();
      const workbook = XLSX.read(buf, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        return NextResponse.json({ error: "Sheet file has no worksheets." }, { status: 400 });
      }
      rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[firstSheet],
        { defval: "" },
      );
    } else {
      const json = (await request.json()) as { rows?: Record<string, unknown>[] };
      rawRows = Array.isArray(json.rows) ? json.rows : [];
    }

    if (rawRows.length === 0) {
      return NextResponse.json(
        { error: "The uploaded sheet contains zero data rows." },
        { status: 400 },
      );
    }

    const validRows: Record<string, unknown>[] = [];
    const validationErrors: string[] = [];

    rawRows.forEach((rawRow, idx) => {
      const built = buildDbRow(resource, rawRow, idx);
      if (built.error) {
        validationErrors.push(built.error);
      } else if (built.row) {
        validRows.push(built.row);
      }
    });

    if (validRows.length === 0) {
      return NextResponse.json(
        {
          error:
            validationErrors[0] ||
            "No valid rows matched the required column format for this section.",
          errors: validationErrors,
        },
        { status: 400 },
      );
    }

    const meta = RESOURCE_META[resource];
    const query = meta.upsertCol
      ? supabase
          .from(meta.table)
          .upsert(validRows, { onConflict: meta.upsertCol })
          .select("*")
      : supabase.from(meta.table).insert(validRows).select("*");

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag(meta.tag, "max");
    revalidatePath("/");
    revalidatePath(meta.path);

    return NextResponse.json(
      {
        importedCount: data?.length ?? validRows.length,
        skippedCount: validationErrors.length,
        errors: validationErrors,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to parse or import uploaded sheet." },
      { status: 500 },
    );
  }
}
