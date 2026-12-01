import { NextResponse } from "next/server";
import { completeGoogleEditorialAuth } from "@/lib/server/google-auth";
import { setAuthCookies } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";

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
    const displayName = String(
      meta.full_name || meta.name || email.split("@")[0] || "Editorial Member",
    ).trim();

    const result = await completeGoogleEditorialAuth({
      email,
      displayName,
      affiliation: body.affiliation,
      requestNote: body.requestNote,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          code: result.code,
          email: result.email,
          error: result.error,
        },
        { status: result.status },
      );
    }

    await setAuthCookies(result.accessToken, result.refreshToken);
    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json(
      { error: "Google authentication verification failed." },
      { status: 500 },
    );
  }
}
