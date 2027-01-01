import { NextRequest, NextResponse } from "next/server";
import {
  getUsersCollection,
  isMongoUnavailableError,
} from "@/lib/mongodb";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  attachSessionCookie,
  toPublicUser,
  verifyPassword,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(request, "auth:login", {
    limit: 15,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Informe seu e-mail e sua senha." },
        { status: 400 },
      );
    }

    const col = await getUsersCollection();
    const user = await col.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "E-mail ou senha inválidos." },
        { status: 401 },
      );
    }

    const publicUser = toPublicUser(user);
    const response = NextResponse.json({ user: publicUser }, { status: 200 });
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
      { error: "Não foi possível entrar agora." },
      { status: 500 },
    );
  }
}
