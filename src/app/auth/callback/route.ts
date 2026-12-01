import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { completeGoogleEditorialAuth } from "@/lib/server/google-auth";
import { applyAuthCookiesToResponse } from "@/lib/server/jwt-auth";

interface PendingCookie {
  value: string;
  options: CookieOptions;
}

function getPublicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";

  if (forwardedHost && process.env.NODE_ENV !== "development") {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

function buildRedirectResponse(
  origin: string,
  path: string,
  pendingCookies: Map<string, PendingCookie>,
  cacheHeaders: Map<string, string>,
): NextResponse {
  const response = NextResponse.redirect(new URL(path, origin));
  for (const [name, cookie] of pendingCookies.entries()) {
    response.cookies.set(name, cookie.value, cookie.options);
  }
  for (const [key, value] of cacheHeaders.entries()) {
    response.headers.set(key, value);
  }
  return response;
}

/**
 * Exchanges the Supabase Google OAuth PKCE code using first-party SSR cookies,
 * checks Admin approval in editorial_users, and issues app JWT cookies.
 */
export async function GET(request: NextRequest) {
  const origin = getPublicOrigin(request);
  const searchParams = request.nextUrl.searchParams;
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(
        `/admin/login?status=err&message=${encodeURIComponent(oauthError)}`,
        origin,
      ),
    );
  }

  const code = searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(
      new URL(
        `/admin/login?status=err&message=${encodeURIComponent(
          "Missing OAuth authorization code. Please try Google sign-in again.",
        )}`,
        origin,
      ),
    );
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your-project-ref")) {
    return NextResponse.redirect(
      new URL(
        `/admin/login?status=err&message=${encodeURIComponent(
          "Supabase browser credentials (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured.",
        )}`,
        origin,
      ),
    );
  }

  const pendingCookies = new Map<string, PendingCookie>();
  const cacheHeaders = new Map<string, string>();

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          pendingCookies.set(name, { value, options });
        }
        if (headers) {
          for (const [key, value] of Object.entries(headers)) {
            cacheHeaders.set(key, value);
          }
        }
      },
    },
  });

  const { data: exchangeData, error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError || !exchangeData.user?.email) {
    return buildRedirectResponse(
      origin,
      `/admin/login?status=err&message=${encodeURIComponent(
        exchangeError?.message || "Google sign-in session could not be verified.",
      )}`,
      pendingCookies,
      cacheHeaders,
    );
  }

  const email = exchangeData.user.email.toLowerCase();
  const meta = (exchangeData.user.user_metadata || {}) as Record<string, unknown>;
  const displayName = String(
    meta.full_name || meta.name || email.split("@")[0] || "Editorial Member",
  ).trim();

  // Clear temporary Supabase SSR auth cookies; the app relies on its own HTTP-only JWT cookies
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});

  const authResult = await completeGoogleEditorialAuth({
    email,
    displayName,
  });

  if (!authResult.ok) {
    const statusParam =
      authResult.code === "PENDING_APPROVAL" ? "pending" : "err";
    return buildRedirectResponse(
      origin,
      `/admin/login?status=${statusParam}&message=${encodeURIComponent(
        authResult.error || "Google sign-in requires Admin approval.",
      )}`,
      pendingCookies,
      cacheHeaders,
    );
  }

  const response = buildRedirectResponse(
    origin,
    "/admin",
    pendingCookies,
    cacheHeaders,
  );
  applyAuthCookiesToResponse(
    response,
    authResult.accessToken,
    authResult.refreshToken,
  );
  return response;
}
