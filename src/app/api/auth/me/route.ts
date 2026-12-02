import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedTeamUser();
  const optional = request.nextUrl.searchParams.get("optional") === "1";

  if (!user) {
    return NextResponse.json(
      { user: null },
      { status: optional ? 200 : 401 },
    );
  }

  return NextResponse.json({ user });
}
