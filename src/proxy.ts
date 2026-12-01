import { NextResponse, type NextRequest } from "next/server";

/**
 * If Supabase falls back to redirecting OAuth PKCE parameters (`?code=...`) to the
 * site root instead of `/auth/callback`, forward transparently with cookies intact.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname !== "/") {
    return NextResponse.next();
  }

  const params = request.nextUrl.searchParams;
  if (params.has("code") || (params.has("error") && params.has("error_description"))) {
    const target = request.nextUrl.clone();
    target.pathname = "/auth/callback";
    return NextResponse.redirect(target);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
