import crypto from "node:crypto";
import { NextResponse } from "next/server";

function getAdminToken(): string {
  return process.env.ADMIN_API_TOKEN?.trim() ?? "";
}

function extractProvidedToken(request: Request): string {
  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  const headerToken = request.headers.get("x-admin-token");
  return headerToken?.trim() ?? "";
}

export function isAdminAuthorized(request: Request): boolean {
  const expected = getAdminToken();
  if (!expected) {
    return false;
  }

  const provided = extractProvidedToken(request);
  if (!provided) {
    return false;
  }

  const expectedHash = crypto
    .createHash("sha256")
    .update(expected, "utf8")
    .digest();
  const providedHash = crypto
    .createHash("sha256")
    .update(provided, "utf8")
    .digest();

  return crypto.timingSafeEqual(expectedHash, providedHash);
}

export function unauthorizedResponse(): NextResponse {
  if (!getAdminToken()) {
    return NextResponse.json(
      { error: "Autenticação administrativa não configurada no servidor." },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
}
