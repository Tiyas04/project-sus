import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { extractRowsFromWorksheet } from "@/lib/cms/sheet-templates";
import {
  CMS_RESOURCE_META,
  isSheetResource,
  validateBatchForResource,
} from "@/lib/cms/sheet-validator";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";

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
      rawRows = extractRowsFromWorksheet(workbook.Sheets[firstSheet], resource);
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

    const { validRows, errors: validationErrors } = validateBatchForResource(
      resource,
      rawRows,
    );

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

    const meta = CMS_RESOURCE_META[resource];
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
