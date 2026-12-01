import "server-only";
import { isImageKitConfigured } from "./imagekit";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";

const BACKEND_TABLES = [
  "issues",
  "campus_stories",
  "department_news",
  "events",
  "people",
  "labs",
  "achievements",
  "gallery_items",
  "leadership_messages",
  "stories",
  "editorial_users",
  "unverified_submissions",
] as const;

export async function getBackendDiagnostics(): Promise<{
  configured: boolean;
  imagekitConfigured: boolean;
  ok: boolean;
  counts: Record<string, number>;
  errors: Record<string, string>;
}> {
  const configured = isSupabaseConfigured();
  const imagekitConfigured = isImageKitConfigured();
  const sb = getSupabaseAdmin();
  if (!configured || !sb) {
    return {
      configured: false,
      imagekitConfigured,
      ok: false,
      counts: {},
      errors: { env: "Supabase URL or SUPABASE_SERVICE_ROLE_KEY not configured." },
    };
  }

  const counts: Record<string, number> = {};
  const errors: Record<string, string> = {};

  await Promise.all(
    BACKEND_TABLES.map(async (table) => {
      const { count, error } = await sb
        .from(table)
        .select("*", { count: "exact", head: true });
      if (error) {
        errors[table] = error.message || `HTTP error querying ${table}`;
      } else {
        counts[table] = count ?? 0;
      }
    }),
  );

  return {
    configured: true,
    imagekitConfigured,
    ok: Object.keys(errors).length === 0,
    counts,
    errors,
  };
}
