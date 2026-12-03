import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

export type SessionRole = "USER" | "MEDICAL_PERSONNEL";
export type Session = { token: string; role: SessionRole; userId?: string };
const COOKIE = "unihealth_session";
const TTL_SECONDS = 60 * 60;

function key() {
  const secret = process.env.UNIHEALTH_SESSION_SECRET;
  if (!secret) throw new Error("UNIHEALTH_SESSION_SECRET is required.");
  const decoded = Buffer.from(secret, "base64");
  if (decoded.length !== 32)
    throw new Error("UNIHEALTH_SESSION_SECRET must be 32 base64-encoded bytes.");
  return decoded;
}

export function sealSession(session: Session) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encoded = Buffer.concat([
    cipher.update(
      JSON.stringify({ ...session, expiresAt: Date.now() + TTL_SECONDS * 1000 }),
    ),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), encoded]
    .map((part) => part.toString("base64url"))
    .join(".");
}

function unsealSession(value: string): Session | null {
  try {
    const [iv, tag, encrypted] = value
      .split(".")
      .map((part) => Buffer.from(part, "base64url"));
    if (!iv || !tag || !encrypted) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), iv);
    decipher.setAuthTag(tag);
    const data: unknown = JSON.parse(
      Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(),
    );
    if (!data || typeof data !== "object") return null;
    const session = data as Session & { expiresAt: number };
    if (
      session.expiresAt < Date.now() ||
      !session.token ||
      !["USER", "MEDICAL_PERSONNEL"].includes(session.role)
    )
      return null;
    return {
      token: session.token,
      role: session.role,
      userId:
        typeof session.userId === "string" && session.userId.length <= 100
          ? session.userId
          : undefined,
    };
  } catch {
    return null;
  }
}

export async function getSession() {
  await connection();
  const value = (await cookies()).get(COOKIE)?.value;
  return value ? unsealSession(value) : null;
}

export function sessionCookie(value: string) {
  return {
    name: COOKIE,
    value,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: TTL_SECONDS,
  };
}

export function expiredSessionCookie() {
  return { ...sessionCookie(""), maxAge: 0 };
}
