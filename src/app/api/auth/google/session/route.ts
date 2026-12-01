import { NextResponse } from "next/server";
import { issueAuthTokensAndPersist, setAuthCookies } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
import type { EditorialUser } from "@/types/editorial";

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured in .env." },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      supabaseAccessToken?: string;
      affiliation?: string;
      requestNote?: string;
    };

    const token = body.supabaseAccessToken?.trim();
    if (!token) {
      return NextResponse.json(
        { error: "Missing Supabase Auth session token." },
        { status: 400 },
      );
    }

    // Verify Supabase Auth JWT cryptographically with Supabase Auth server
    const { data: authData, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !authData.user || !authData.user.email) {
      return NextResponse.json(
        { error: "Could not verify Google sign-in session." },
        { status: 401 },
      );
    }

    const email = authData.user.email.toLowerCase();
    const meta = (authData.user.user_metadata || {}) as Record<string, unknown>;
    const displayName =
      String(meta.full_name || meta.name || email.split("@")[0] || "Editorial Member").trim();

    const { data: existing, error: lookupErr } = await supabase
      .from("editorial_users")
      .select(
        "id, name, email, affiliation, role, auth_provider, approval_status, request_note, is_active, created_at",
      )
      .eq("email", email)
      .maybeSingle();

    if (lookupErr) {
      return NextResponse.json({ error: lookupErr.message }, { status: 500 });
    }

    if (!existing) {
      // First-time Google sign-in creates a Pending access request for Admin approval
      const { error: insertErr } = await supabase.from("editorial_users").insert({
        name: displayName,
        email,
        affiliation: body.affiliation?.trim() || "Google Sign-In · Editorial Request",
        password_hash: "oauth_google",
        password_salt: "oauth",
        role: "student_body",
        auth_provider: "google",
        approval_status: "pending",
        request_note:
          body.requestNote?.trim() || "Signed in via Supabase Google OAuth",
        is_active: false,
      });

      if (insertErr) {
        return NextResponse.json({ error: insertErr.message }, { status: 400 });
      }

      return NextResponse.json(
        {
          code: "PENDING_APPROVAL",
          email,
          error:
            "Your Google login access request has been sent to the Admin and is pending approval.",
        },
        { status: 403 },
      );
    }

    if (existing.approval_status === "pending") {
      return NextResponse.json(
        {
          code: "PENDING_APPROVAL",
          email,
          error:
            "Your Google login access request is pending admin approval. You can sign in once an Admin approves it.",
        },
        { status: 403 },
      );
    }

    if (existing.approval_status === "rejected") {
      return NextResponse.json(
        {
          code: "REJECTED",
          email,
          error: "Your login access request was declined by an Admin.",
        },
        { status: 403 },
      );
    }

    if (!existing.is_active) {
      return NextResponse.json(
        {
          code: "SUSPENDED",
          email,
          error: "Your editorial account is currently suspended. Contact an Admin.",
        },
        { status: 403 },
      );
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
    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Google authentication verification failed." },
      { status: 500 },
    );
  }
}
