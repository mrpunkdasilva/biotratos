import { describe, expect, it } from "vitest";
import {
  hashPassword,
  readCookieValue,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/session";
import type { PublicUser } from "@/lib/types";

const SAMPLE_USER: PublicUser = {
  id: "usr-test-1",
  name: "Maria Silva",
  email: "maria@example.com",
  role: "customer",
  createdAt: "2026-12-30T12:00:00.000Z",
};

describe("session & JWT helpers", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("senha-segura-123");
    expect(hash).toContain(":");
    expect(verifyPassword("senha-segura-123", hash)).toBe(true);
    expect(verifyPassword("senha-errada", hash)).toBe(false);
    expect(verifyPassword("senha-segura-123", "malformed")).toBe(false);
  });

  it("signs and verifies a standard HS256 JWT", () => {
    const token = signSessionToken(SAMPLE_USER);
    const parts = token.split(".");
    expect(parts).toHaveLength(3);

    const header = JSON.parse(
      Buffer.from(parts[0], "base64url").toString("utf8"),
    );
    expect(header).toEqual({ alg: "HS256", typ: "JWT" });

    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    );
    expect(payload.sub).toBe(SAMPLE_USER.id);
    expect(payload.email).toBe(SAMPLE_USER.email);
    expect(typeof payload.iat).toBe("number");
    expect(typeof payload.exp).toBe("number");
    expect(payload.exp).toBeGreaterThan(payload.iat);

    expect(verifySessionToken(token)).toEqual(SAMPLE_USER);
  });

  it("rejects tampered JWTs and disallowed algorithms", () => {
    const token = signSessionToken(SAMPLE_USER);
    const [header, payload] = token.split(".");
    expect(verifySessionToken(`${header}.${payload}.tampered-sig`)).toBeNull();
    expect(verifySessionToken("invalid")).toBeNull();

    const noneHeader = Buffer.from(
      JSON.stringify({ alg: "none", typ: "JWT" }),
      "utf8",
    ).toString("base64url");
    expect(verifySessionToken(`${noneHeader}.${payload}.`)).toBeNull();
  });

  it("extracts cookie values from Cookie header", () => {
    expect(
      readCookieValue("a=1; biotratos_session=h.p.s; b=2", "biotratos_session"),
    ).toBe("h.p.s");
    expect(readCookieValue("a=1; b=2", "biotratos_session")).toBeNull();
    expect(readCookieValue(null, "biotratos_session")).toBeNull();
  });
});
