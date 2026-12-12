import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { q, q1 } from "./db";
import type { Profile } from "./types";

const COOKIE = "mc_session";
const DEFAULT_ADMINS = "patrickduell24@gmail.com";

function secret() {
  // SESSION_SECRET is optional: falls back to a key derived from the database password.
  const base = process.env.SESSION_SECRET || `${process.env.DATABASE_URL || "local-dev"}::munich-circuit-session`;
  return createHash("sha256").update(base).digest();
}

export function isAdminEmail(email: string) {
  const admins = (process.env.ADMIN_EMAILS || DEFAULT_ADMINS).split(",").map((s) => s.trim().toLowerCase());
  return admins.includes(email.toLowerCase());
}

export async function createLoginToken(profileId: string, nextPath: string) {
  const token = randomBytes(24).toString("base64url");
  const hash = createHash("sha256").update(token).digest("hex");
  await q(
    "insert into login_tokens (token_hash, profile_id, next_path, expires_at) values ($1, $2, $3, now() + interval '30 minutes')",
    [hash, profileId, nextPath],
  );
  return token;
}

export async function consumeLoginToken(token: string) {
  const hash = createHash("sha256").update(token).digest("hex");
  // Reusable within its 30 minutes, so email link scanners that pre-open links don't break the login.
  return q1<{ profile_id: string; next_path: string | null }>(
    "update login_tokens set used_at = coalesce(used_at, now()) where token_hash = $1 and expires_at > now() returning profile_id, next_path",
    [hash],
  );
}

export async function startSession(profileId: string) {
  const jwt = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(profileId)
    .setIssuedAt()
    .setExpirationTime("90d")
    .sign(secret());
  const c = await cookies();
  c.set(COOKIE, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  await q("update profiles set last_login_at = now() where id = $1", [profileId]);
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<Profile | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return (await q1<Profile>("select * from profiles where id = $1", [payload.sub])) ?? null;
  } catch {
    return null;
  }
}

export async function requireUser(next = "/me"): Promise<Profile> {
  const u = await currentUser();
  if (!u) redirect(`/signup?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin(): Promise<Profile> {
  const u = await currentUser();
  if (!u) redirect(`/login?next=/admin`);
  if (!isAdminEmail(u.email)) redirect("/me");
  return u;
}

export async function track(profileId: string | null, type: string, data: Record<string, unknown> = {}) {
  try {
    await q("insert into events (profile_id, type, data) values ($1, $2, $3::jsonb)", [profileId, type, JSON.stringify(data)]);
  } catch (e) {
    console.error("track failed", e);
  }
}
