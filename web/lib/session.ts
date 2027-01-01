import crypto from "node:crypto";
import type { NextResponse } from "next/server";
import type { PublicUser, UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "biotratos_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface JwtHeader {
  alg: "HS256";
  typ: "JWT";
}

interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: PublicUser["role"];
  createdAt: string;
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production.");
  }
  return "biotratos-local-dev-secret-change-in-production";
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

/** Hashes a plain password using scrypt with a random 16-byte salt. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/** Verifies a plain password against a stored `salt:hash` string in constant time. */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/** Signs a standard RFC 7519 HS256 JWT (`header.payload.signature`). */
export function signSessionToken(user: PublicUser): string {
  const now = Math.floor(Date.now() / 1000);
  const header: JwtHeader = { alg: "HS256", typ: "JWT" };
  const payload: JwtPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}`;
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(signingInput, "utf8")
    .digest("base64url");

  return `${signingInput}.${signature}`;
}

/** Verifies a standard HS256 JWT, enforcing algorithm, signature, and expiration. */
export function verifySessionToken(token: string): PublicUser | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, providedSig] = parts;
  if (!encodedHeader || !encodedPayload || !providedSig) return null;

  try {
    const header = JSON.parse(
      base64UrlDecode(encodedHeader),
    ) as Partial<JwtHeader>;
    if (header.alg !== "HS256" || header.typ !== "JWT") {
      return null;
    }

    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(signingInput, "utf8")
      .digest("base64url");

    const a = Buffer.from(expectedSig, "utf8");
    const b = Buffer.from(providedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const payload = JSON.parse(
      base64UrlDecode(encodedPayload),
    ) as Partial<JwtPayload>;

    if (
      !payload.sub ||
      !payload.email ||
      !payload.name ||
      !payload.role ||
      typeof payload.exp !== "number" ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      createdAt: payload.createdAt ?? "",
    };
  } catch {
    return null;
  }
}

export function readCookieValue(
  cookieHeader: string | null,
  name: string,
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(eqIndex + 1).trim());
    }
  }
  return null;
}

export function getSessionFromRequest(request: Request): PublicUser | null {
  const token = readCookieValue(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME,
  );
  if (!token) return null;
  return verifySessionToken(token);
}

export function attachSessionCookie(
  response: NextResponse,
  user: PublicUser,
): void {
  const token = signSessionToken(user);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}
