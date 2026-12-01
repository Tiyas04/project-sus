import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  REFRESH_COOKIE,
  rotateRefreshToken,
  setAuthCookies,
} from "@/lib/server/jwt-auth";

export async function POST() {
  const store = await cookies();
  const rawRefresh = store.get(REFRESH_COOKIE)?.value;
  if (!rawRefresh) {
    return NextResponse.json({ error: "Missing refresh token." }, { status: 401 });
  }

  const rotated = await rotateRefreshToken(rawRefresh);
  if (!rotated) {
    await clearAuthCookies();
    return NextResponse.json({ error: "Refresh token expired or revoked." }, { status: 401 });
  }

  await setAuthCookies(rotated.accessToken, rotated.refreshToken);
  return NextResponse.json({ user: rotated.user });
}
