import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

import type { SessionUser } from "@/lib/types";

export const SESSION_COOKIE = "sm_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  if (stored.startsWith("scrypt$")) {
    const [, salt, expected] = stored.split("$");
    if (!salt || !expected) return false;
    const actual = scryptSync(password, salt, 64).toString("hex");
    return safeEqual(actual, expected);
  }

  return safeEqual(password, stored);
}

function getSecret() {
  return (
    process.env.AUTH_SECRET ||
    "san-melvin-local-development-secret-change-in-production"
  );
}

export function createSessionToken(user: SessionUser) {
  const payload = Buffer.from(
    JSON.stringify({
      ...user,
      exp: Date.now() + SESSION_MAX_AGE * 1000,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function readSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = createHmac("sha256", getSecret())
      .update(payload)
      .digest("base64url");

    if (!safeEqual(signature, expected)) return null;

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as SessionUser & { exp: number };

    if (!data.exp || data.exp < Date.now()) return null;

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role === "Administrador" ? "Administrador" : "Cliente",
    };
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  return readSessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export function sessionCookie(user: SessionUser, remember = true) {
  const cookie = {
    name: SESSION_COOKIE,
    value: createSessionToken(user),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  return remember ? { ...cookie, maxAge: SESSION_MAX_AGE } : cookie;
}

export const RESET_TOKEN_MINUTES = 30;

export type PasswordResetClaims = {
  userId: number;
  email: string;
  passwordFingerprint: string;
  expiresAt: number;
};

/**
 * Fingerprint of the current password hash. It is embedded in the reset token
 * so the link becomes invalid as soon as the password changes (single use).
 */
export function passwordFingerprint(storedPassword: string) {
  return createHash("sha256")
    .update(storedPassword)
    .digest("base64url")
    .slice(0, 24);
}

export function createResetToken({
  userId,
  email,
  currentPasswordHash,
}: {
  userId: number;
  email: string;
  currentPasswordHash: string;
}) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      email: email.toLowerCase(),
      pwd: passwordFingerprint(currentPasswordHash),
      exp: Date.now() + RESET_TOKEN_MINUTES * 60 * 1000,
      purpose: "password-reset",
    }),
  ).toString("base64url");

  const signature = createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function readResetToken(
  token: string | undefined,
): PasswordResetClaims | null {
  if (!token) return null;

  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = createHmac("sha256", getSecret())
      .update(payload)
      .digest("base64url");

    if (!safeEqual(signature, expected)) return null;

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as {
      sub?: number;
      email?: string;
      pwd?: string;
      exp?: number;
      purpose?: string;
    };

    if (
      data.purpose !== "password-reset" ||
      !data.sub ||
      !data.email ||
      !data.pwd ||
      !data.exp ||
      data.exp < Date.now()
    ) {
      return null;
    }

    return {
      userId: Number(data.sub),
      email: data.email.toLowerCase(),
      passwordFingerprint: data.pwd,
      expiresAt: Number(data.exp),
    };
  } catch {
    return null;
  }
}

export function matchDemoUser(): SessionUser | null {
  return null;
}
