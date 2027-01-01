import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getUsersCollection,
  isMongoUnavailableError,
} from "@/lib/mongodb";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  attachSessionCookie,
  hashPassword,
  toPublicUser,
} from "@/lib/session";
import type { UserRecord } from "@/lib/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(request, "auth:register", {
    limit: 10,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Informe seu nome completo." },
        { status: 400 },
      );
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 },
      );
    }

    const col = await getUsersCollection();
    const existing = await col.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "Já existe uma conta cadastrada com este e-mail." },
        { status: 409 },
      );
    }

    const user: UserRecord = {
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      role: "customer",
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    await col.insertOne(user);
    const publicUser = toPublicUser(user);
    const response = NextResponse.json({ user: publicUser }, { status: 201 });
    attachSessionCookie(response, publicUser);
    return response;
  } catch (error) {
    if (isMongoUnavailableError(error)) {
      return NextResponse.json(
        { error: "Banco de dados indisponível no momento." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Não foi possível criar a conta agora." },
      { status: 500 },
    );
  }
}
