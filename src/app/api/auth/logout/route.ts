import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  REFRESH_COOKIE,
  revokeRefreshToken,
} from "@/lib/server/jwt-auth";

export async function POST() {
  const store = await cookies();
  const rawRefresh = store.get(REFRESH_COOKIE)?.value;
  if (rawRefresh) {
    await revokeRefreshToken(rawRefresh);
  }
  await clearAuthCookies();
  return NextResponse.json({ ok: true });
}
