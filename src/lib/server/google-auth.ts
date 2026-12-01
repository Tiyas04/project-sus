import "server-only";
import { issueAuthTokensAndPersist } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
import type { EditorialUser } from "@/types/editorial";

export type GoogleEditorialAuthResult =
  | {
      ok: true;
      user: EditorialUser;
      accessToken: string;
      refreshToken: string;
    }
  | {
      ok: false;
      status: number;
      code: "NOT_CONFIGURED" | "PENDING_APPROVAL" | "REJECTED" | "SUSPENDED" | "ERROR";
      email?: string;
      error: string;
    };

/**
 * Looks up or creates an editorial account for a Google-authenticated email,
 * enforces Admin approval before login, and issues app JWT tokens when approved.
 */
export async function completeGoogleEditorialAuth(params: {
  email: string;
  displayName: string;
  affiliation?: string;
  requestNote?: string;
}): Promise<GoogleEditorialAuthResult> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      code: "NOT_CONFIGURED",
      error: "Supabase is not configured in environment variables.",
    };
  }

  const email = params.email.trim().toLowerCase();
  const displayName =
    params.displayName.trim() || email.split("@")[0] || "Editorial Member";

  const { data: existing, error: lookupErr } = await supabase
    .from("editorial_users")
    .select(
      "id, name, email, affiliation, role, auth_provider, approval_status, request_note, is_active, created_at",
    )
    .eq("email", email)
    .maybeSingle();

  if (lookupErr) {
    return {
      ok: false,
      status: 500,
      code: "ERROR",
      error: lookupErr.message,
    };
  }

  if (!existing) {
    const { error: insertErr } = await supabase.from("editorial_users").insert({
      name: displayName,
      email,
      affiliation:
        params.affiliation?.trim() || "Google Sign-In · Editorial Request",
      password_hash: "oauth_google",
      password_salt: "oauth",
      role: "student_body",
      auth_provider: "google",
      approval_status: "pending",
      request_note:
        params.requestNote?.trim() || "Signed in via Supabase Google OAuth",
      is_active: false,
    });

    if (insertErr) {
      return {
        ok: false,
        status: 400,
        code: "ERROR",
        error: insertErr.message,
      };
    }

    return {
      ok: false,
      status: 403,
      code: "PENDING_APPROVAL",
      email,
      error:
        "Your Google login access request has been sent to the Admin and is pending approval.",
    };
  }

  if (existing.approval_status === "pending") {
    return {
      ok: false,
      status: 403,
      code: "PENDING_APPROVAL",
      email,
      error:
        "Your Google login access request is pending admin approval. You can sign in once an Admin approves it.",
    };
  }

  if (existing.approval_status === "rejected") {
    return {
      ok: false,
      status: 403,
      code: "REJECTED",
      email,
      error: "Your login access request was declined by an Admin.",
    };
  }

  if (!existing.is_active) {
    return {
      ok: false,
      status: 403,
      code: "SUSPENDED",
      email,
      error: "Your editorial account is currently suspended. Contact an Admin.",
    };
  }

  const user: EditorialUser = {
    id: existing.id,
    name: existing.name,
    email: existing.email,
    affiliation: existing.affiliation,
    role: existing.role === "admin" ? "admin" : "student_body",
    authProvider: existing.auth_provider || "google",
    approvalStatus: "approved",
    requestNote: existing.request_note ?? undefined,
    isActive: existing.is_active,
    createdAt: existing.created_at,
  };

  const { accessToken, refreshToken } = await issueAuthTokensAndPersist(user);
  return { ok: true, user, accessToken, refreshToken };
}
