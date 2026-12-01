import { NextResponse } from "next/server";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";

export async function GET() {
  const user = await getAuthenticatedTeamUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}
