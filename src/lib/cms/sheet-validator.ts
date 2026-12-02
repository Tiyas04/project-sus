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
import {
  normalizeSheetRowForResource,
  slugifySheetText,
  type SheetResourceKey,
} from "./sheet-templates";

export interface CmsResourceMeta {
  table: string;
  tag: string;
  path: string;
  upsertCol?: string;
}

export const CMS_RESOURCE_META: Record<SheetResourceKey, CmsResourceMeta> = {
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

export function isSheetResource(val: string): val is SheetResourceKey {
  return val in CMS_RESOURCE_META;
}

export function validateAndBuildDbRow(
  resource: SheetResourceKey,
  rawRow: Record<string, unknown>,
  rowIndex: number,
): {
  normalized: Record<string, unknown>;
  row?: Record<string, unknown>;
  error?: string;
} {
  const normalized = normalizeSheetRowForResource(resource, rawRow, rowIndex);

  if (resource === "events") {
    const p = cmsEventSchema.safeParse(normalized);
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
      row: {
        slug: `${slugifySheetText(p.data.issueNumber)}-${slugifySheetText(p.data.title)}`,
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
      row: {
        slug: slugifySheetText(p.data.title),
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
      row: {
        slug: slugifySheetText(p.data.title),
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
    if (!p.success) {
      return {
        normalized,
        error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
      };
    }
    return {
      normalized,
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
  if (!p.success) {
    return {
      normalized,
      error: `Row ${rowIndex + 1} (${p.error.issues[0]?.path.join(".") || "field"}): ${p.error.issues[0]?.message}`,
    };
  }
  return {
    normalized,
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

/**
 * Deduplicates intra-batch rows targeting an ON CONFLICT upsert column (last row wins)
 * so PostgreSQL does not fail with "ON CONFLICT DO UPDATE command cannot affect row a second time".
 */
export function deduplicateUpsertRows(
  rows: Record<string, unknown>[],
  upsertCol?: string,
): Record<string, unknown>[] {
  if (!upsertCol) return rows;
  const deduped = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const conflictKey = String(row[upsertCol] ?? "");
    deduped.set(conflictKey, row);
  }
  return Array.from(deduped.values());
}

export function validateBatchForResource(
  resource: SheetResourceKey,
  rawRows: Record<string, unknown>[],
): {
  validRows: Record<string, unknown>[];
  errors: string[];
  previews: {
    rowNumber: number;
    normalized: Record<string, unknown>;
    error?: string;
  }[];
} {
  const validRows: Record<string, unknown>[] = [];
  const errors: string[] = [];
  const previews: {
    rowNumber: number;
    normalized: Record<string, unknown>;
    error?: string;
  }[] = [];

  rawRows.forEach((rawRow, idx) => {
    const hasAnyValue = Object.values(rawRow).some(
      (v) => v !== undefined && v !== null && String(v).trim().length > 0,
    );
    if (!hasAnyValue) return;

    const result = validateAndBuildDbRow(resource, rawRow, idx);
    previews.push({
      rowNumber: idx + 1,
      normalized: result.normalized,
      error: result.error,
    });
    if (result.error) {
      errors.push(result.error);
    } else if (result.row) {
      validRows.push(result.row);
    }
  });

  const meta = CMS_RESOURCE_META[resource];
  return {
    validRows: deduplicateUpsertRows(validRows, meta.upsertCol),
    errors,
    previews,
  };
}
