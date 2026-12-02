import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  extractMastersheetFromArrayBuffer,
  MASTER_SECTION_ORDER,
  SHEET_TEMPLATES,
  type SheetResourceKey,
} from "@/lib/cms/sheet-templates";
import {
  CMS_RESOURCE_META,
  isSheetResource,
  validateBatchForResource,
} from "@/lib/cms/sheet-validator";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";

export interface MastersheetSectionOutcome {
  resource: SheetResourceKey;
  label: string;
  submittedCount: number;
  importedCount: number;
  skippedCount: number;
  errors: string[];
  dbError?: string;
}

export async function POST(request: Request) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Approved Admin or Editorial Team login required." },
      { status: 401 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured in .env." },
      { status: 503 },
    );
  }

  try {
    let sectionsInput: Partial<Record<SheetResourceKey, Record<string, unknown>[]>> = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "No mastersheet file provided." },
          { status: 400 },
        );
      }
      const extracted = extractMastersheetFromArrayBuffer(await file.arrayBuffer());
      sectionsInput = extracted.sections;
    } else {
      const json = (await request.json()) as {
        sections?: Record<string, Record<string, unknown>[]>;
      };
      if (json.sections && typeof json.sections === "object") {
        for (const [key, rows] of Object.entries(json.sections)) {
          if (isSheetResource(key) && Array.isArray(rows)) {
            sectionsInput[key] = rows;
          }
        }
      }
    }

    const activeSections = MASTER_SECTION_ORDER.filter(
      (key) => (sectionsInput[key]?.length ?? 0) > 0,
    );

    if (activeSections.length === 0) {
      return NextResponse.json(
        {
          error:
            "No matching section data found in the uploaded mastersheet. Ensure tab names or the `section` column match ECE-RNC CMS sections.",
        },
        { status: 400 },
      );
    }

    const outcomes: MastersheetSectionOutcome[] = [];
    let totalImported = 0;
    let totalSkipped = 0;

    for (const resource of activeSections) {
      const rawRows = sectionsInput[resource] ?? [];
      const { validRows, errors: validationErrors } = validateBatchForResource(
        resource,
        rawRows,
      );
      const meta = CMS_RESOURCE_META[resource];

      if (validRows.length === 0) {
        totalSkipped += validationErrors.length;
        outcomes.push({
          resource,
          label: SHEET_TEMPLATES[resource].label,
          submittedCount: rawRows.length,
          importedCount: 0,
          skippedCount: validationErrors.length,
          errors: validationErrors,
        });
        continue;
      }

      const query = meta.upsertCol
        ? supabase
            .from(meta.table)
            .upsert(validRows, { onConflict: meta.upsertCol })
            .select("*")
        : supabase.from(meta.table).insert(validRows).select("*");

      const { data, error } = await query;
      if (error) {
        totalSkipped += rawRows.length;
        outcomes.push({
          resource,
          label: SHEET_TEMPLATES[resource].label,
          submittedCount: rawRows.length,
          importedCount: 0,
          skippedCount: rawRows.length,
          errors: validationErrors,
          dbError: error.message,
        });
        continue;
      }

      const importedCount = data?.length ?? validRows.length;
      totalImported += importedCount;
      totalSkipped += validationErrors.length;

      revalidateTag(meta.tag, "max");
      revalidatePath(meta.path);

      outcomes.push({
        resource,
        label: SHEET_TEMPLATES[resource].label,
        submittedCount: rawRows.length,
        importedCount,
        skippedCount: validationErrors.length,
        errors: validationErrors,
      });
    }

    revalidatePath("/");
    revalidatePath("/admin");

    if (totalImported === 0) {
      const firstIssue =
        outcomes.find((o) => o.dbError)?.dbError ||
        outcomes.find((o) => o.errors.length > 0)?.errors[0] ||
        "No valid rows could be imported from the mastersheet.";
      return NextResponse.json(
        { error: firstIssue, outcomes, totalImported, totalSkipped },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        totalImported,
        totalSkipped,
        outcomes,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to parse or import uploaded mastersheet." },
      { status: 500 },
    );
  }
}
