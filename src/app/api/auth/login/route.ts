import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/forms";
import { getSupabaseAdmin } from "@/lib/server/supabase";
import {
  issueAuthTokensAndPersist,
  setAuthCookies,
  verifyPassword,
} from "@/lib/server/jwt-auth";
import type { EditorialUser } from "@/types/editorial";

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
      },
      { status: 503 },
    );
  }

  try {
    const json = await request.json();
    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials." },
        { status: 400 },
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { data: userRow, error } = await supabase
      .from("editorial_users")
      .select(
        "id, name, email, affiliation, password_hash, password_salt, role, auth_provider, approval_status, request_note, is_active, created_at",
      )
      .eq("email", email)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!userRow) {
      return NextResponse.json(
        {
          code: "NO_ACCOUNT",
          error:
            "No approved account exists for this email yet. Switch to 'Request Login Access' or click 'Continue with Google' to request Admin approval.",
        },
        { status: 401 },
      );
    }

    if (userRow.auth_provider === "google" && userRow.password_hash === "oauth_google") {
      return NextResponse.json(
        {
          code: "USE_GOOGLE",
          error:
            "This account was requested with Google Sign-In. Please click 'Continue with Google' below.",
        },
        { status: 401 },
      );
    }

    if (!verifyPassword(parsed.data.password, userRow.password_salt, userRow.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (userRow.approval_status === "pending") {
      return NextResponse.json(
        {
          code: "PENDING_APPROVAL",
          error:
            "Your login access request is pending admin approval. You can sign in once an Admin approves your request.",
        },
        { status: 403 },
      );
    }

    if (userRow.approval_status === "rejected") {
      return NextResponse.json(
        {
          code: "REJECTED",
          error:
            "Your login access request was declined by an Admin. You may submit a new access request if needed.",
        },
        { status: 403 },
      );
    }

    if (!userRow.is_active) {
      return NextResponse.json(
        {
          code: "SUSPENDED",
          error: "Your editorial account is currently suspended. Contact an Admin.",
        },
        { status: 403 },
      );
    }

    const user: EditorialUser = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      affiliation: userRow.affiliation,
      role: userRow.role === "admin" ? "admin" : "student_body",
      approvalStatus: "approved",
      requestNote: userRow.request_note ?? undefined,
      isActive: userRow.is_active,
      createdAt: userRow.created_at,
    };

    const { accessToken, refreshToken } = await issueAuthTokensAndPersist(user);
    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
