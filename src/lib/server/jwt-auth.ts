import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import type { EditorialUser } from "@/types/editorial";
import { getSupabaseAdmin } from "./supabase";

export const ACCESS_COOKIE = "ece_access_token";
export const REFRESH_COOKIE = "ece_refresh_token";

const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getAccessSecret(): Uint8Array {
  const raw = process.env.JWT_ACCESS_SECRET || "ece-rnc-dev-access-secret-set-in-env";
  return new TextEncoder().encode(raw);
}

function getRefreshSecret(): Uint8Array {
  const raw = process.env.JWT_REFRESH_SECRET || "ece-rnc-dev-refresh-secret-set-in-env";
  return new TextEncoder().encode(raw);
}

const BCRYPT_COST = 12;

export function hashPassword(password: string): { hash: string; salt: string } {
  const hash = bcrypt.hashSync(password, BCRYPT_COST);
  return { hash, salt: "bcrypt" };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  if (expectedHash.startsWith("$2")) {
    return bcrypt.compareSync(password, expectedHash);
  }
  // Legacy scrypt fallback for any previously seeded accounts
  if (!salt || salt === "bcrypt") return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(derived, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function signAccessToken(user: EditorialUser): Promise<string> {
  return new SignJWT({
    email: user.email,
    name: user.name,
    affiliation: user.affiliation,
    role: user.role,
    typ: "access",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(getAccessSecret());
}

export async function signRefreshToken(userId: string, tokenId: string): Promise<string> {
  return new SignJWT({
    jti: tokenId,
    typ: "refresh",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TTL_SECONDS}s`)
    .sign(getRefreshSecret());
}

export async function issueAuthTokensAndPersist(user: EditorialUser): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const supabase = getSupabaseAdmin();
  const tokenId = crypto.randomUUID();
  const accessToken = await signAccessToken(user);
  const refreshToken = await signRefreshToken(user.id, tokenId);

  if (supabase) {
    const expiresAt = new Date(Date.now() + REFRESH_TTL_SECONDS * 1000).toISOString();
    await supabase.from("refresh_tokens").insert({
      id: tokenId,
      user_id: user.id,
      token_hash: hashToken(refreshToken),
      expires_at: expiresAt,
    });
  }

  return { accessToken, refreshToken };
}

function buildAuthCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function applyAuthCookiesToResponse(
  response: NextResponse,
  accessToken: string,
  refreshToken: string,
): void {
  response.cookies.set(ACCESS_COOKIE, accessToken, buildAuthCookieOptions(ACCESS_TTL_SECONDS));
  response.cookies.set(REFRESH_COOKIE, refreshToken, buildAuthCookieOptions(REFRESH_TTL_SECONDS));
}

export async function setAuthCookies(accessToken: string, refreshToken: string): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, buildAuthCookieOptions(ACCESS_TTL_SECONDS));
  store.set(REFRESH_COOKIE, refreshToken, buildAuthCookieOptions(REFRESH_TTL_SECONDS));
}

export async function clearAuthCookies(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function verifyAccessToken(token: string): Promise<EditorialUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    if (payload.typ !== "access" || !payload.sub) return null;
    const role = payload.role === "admin" ? "admin" : payload.role === "student_body" ? "student_body" : null;
    if (!role) return null;

    return {
      id: payload.sub,
      name: String(payload.name || ""),
      email: String(payload.email || ""),
      affiliation: String(payload.affiliation || ""),
      role,
      approvalStatus: "approved",
      isActive: true,
      createdAt: "",
    };
  } catch {
    return null;
  }
}

export async function rotateRefreshToken(rawRefreshToken: string): Promise<{
  user: EditorialUser;
  accessToken: string;
  refreshToken: string;
} | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  try {
    const { payload } = await jwtVerify(rawRefreshToken, getRefreshSecret());
    if (payload.typ !== "refresh" || !payload.sub || !payload.jti) return null;

    const tokenHash = hashToken(rawRefreshToken);
    const { data: tokenRow, error: tokenErr } = await supabase
      .from("refresh_tokens")
      .select("id, user_id, expires_at, revoked_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (tokenErr || !tokenRow || tokenRow.revoked_at) return null;
    if (new Date(tokenRow.expires_at).getTime() <= Date.now()) return null;

    const { data: userRow, error: userErr } = await supabase
      .from("editorial_users")
      .select("id, name, email, affiliation, role, approval_status, is_active, created_at")
      .eq("id", tokenRow.user_id)
      .maybeSingle();

    if (
      userErr ||
      !userRow ||
      !userRow.is_active ||
      (userRow.approval_status && userRow.approval_status !== "approved")
    ) {
      return null;
    }

    // Revoke old refresh token (single-use rotation)
    await supabase
      .from("refresh_tokens")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", tokenRow.id);

    const user: EditorialUser = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      affiliation: userRow.affiliation,
      role: userRow.role === "admin" ? "admin" : "student_body",
      approvalStatus: "approved",
      isActive: userRow.is_active,
      createdAt: userRow.created_at,
    };

    const next = await issueAuthTokensAndPersist(user);
    return { user, ...next };
  } catch {
    return null;
  }
}

export async function revokeRefreshToken(rawRefreshToken: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase || !rawRefreshToken) return;
  await supabase
    .from("refresh_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("token_hash", hashToken(rawRefreshToken));
}

export async function getAuthenticatedTeamUser(): Promise<EditorialUser | null> {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  if (accessToken) {
    const verified = await verifyAccessToken(accessToken);
    if (verified) {
      // Confirm account hasn't been deactivated or role changed in DB
      const supabase = getSupabaseAdmin();
      if (!supabase) return verified;
      const { data } = await supabase
        .from("editorial_users")
        .select("id, name, email, affiliation, role, approval_status, is_active, created_at")
        .eq("id", verified.id)
        .maybeSingle();

      if (
        !data ||
        !data.is_active ||
        (data.approval_status && data.approval_status !== "approved")
      ) {
        return null;
      }
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        affiliation: data.affiliation,
        role: data.role === "admin" ? "admin" : "student_body",
        approvalStatus: "approved",
        isActive: data.is_active,
        createdAt: data.created_at,
      };
    }
  }

  // Fallback check via refresh token in Server Components (read-only cookie check without mutating cookies during RSC render)
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;

  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  try {
    const { payload } = await jwtVerify(refreshToken, getRefreshSecret());
    if (payload.typ !== "refresh" || !payload.sub) return null;

    const { data: tokenRow } = await supabase
      .from("refresh_tokens")
      .select("id, user_id, expires_at, revoked_at")
      .eq("token_hash", hashToken(refreshToken))
      .maybeSingle();

    if (!tokenRow || tokenRow.revoked_at || new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      return null;
    }

    const { data: userRow } = await supabase
      .from("editorial_users")
      .select("id, name, email, affiliation, role, approval_status, is_active, created_at")
      .eq("id", tokenRow.user_id)
      .maybeSingle();

    if (
      !userRow ||
      !userRow.is_active ||
      (userRow.approval_status && userRow.approval_status !== "approved")
    ) {
      return null;
    }
    return {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      affiliation: userRow.affiliation,
      role: userRow.role === "admin" ? "admin" : "student_body",
      approvalStatus: "approved",
      isActive: userRow.is_active,
      createdAt: userRow.created_at,
    };
  } catch {
    return null;
  }
}
