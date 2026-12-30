import { NextRequest, NextResponse } from "next/server";
import {
  isValidAnalyticsEvent,
  normalizeAnalyticsPath,
  sanitizeMetadata,
} from "@/lib/analytics";
import {
  getAnalyticsCollection,
  isMongoUnavailableError,
} from "@/lib/mongodb";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { readJsonWithLimit } from "@/lib/request-body";
import type { AnalyticsEventInput, AnalyticsEventRecord } from "@/lib/types";

const MAX_BODY_BYTES = 4_096;
const RECENT_LIMIT = 20;

function sanitizeSessionId(raw: unknown): string {
  if (typeof raw !== "string") {
    return "anonymous";
  }
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9_-]{1,80}$/.test(trimmed)) {
    return trimmed;
  }
  return "anonymous";
}

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(request, "analytics:post", {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.retryAfterSeconds);
  }

  const parsed = await readJsonWithLimit<unknown>(request, MAX_BODY_BYTES);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status },
    );
  }

  const rawBody = parsed.data;
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Evento de analytics inválido." },
      { status: 400 },
    );
  }

  const body = rawBody as Partial<AnalyticsEventInput>;
  if (!isValidAnalyticsEvent(body.event)) {
    return NextResponse.json(
      { error: "Nome de evento de analytics não permitido." },
      { status: 400 },
    );
  }

  const sanitizedMetadata = sanitizeMetadata(
    body.metadata &&
      typeof body.metadata === "object" &&
      !Array.isArray(body.metadata)
      ? body.metadata
      : undefined,
  );

  const record: AnalyticsEventRecord = {
    event: body.event,
    path: normalizeAnalyticsPath(body.path),
    sessionId: sanitizeSessionId(body.sessionId),
    ...(sanitizedMetadata ? { metadata: sanitizedMetadata } : {}),
    timestamp: new Date().toISOString(),
  };

  try {
    const col = await getAnalyticsCollection();
    await col.insertOne({ ...record });
    return NextResponse.json({ ok: true, persisted: true }, { status: 201 });
  } catch (error) {
    console.warn(
      "[POST /api/analytics] Evento aceito sem persistência:",
      isMongoUnavailableError(error)
        ? "MongoDB indisponível."
        : error instanceof Error
          ? error.message
          : error,
    );
    return NextResponse.json({ ok: true, persisted: false }, { status: 202 });
  }
}

export async function GET() {
  try {
    const col = await getAnalyticsCollection();
    const [totalEvents, grouped, recentRaw] = await Promise.all([
      col.countDocuments(),
      col
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$event", count: { $sum: 1 } } },
        ])
        .toArray(),
      col
        .find(
          {},
          {
            projection: {
              _id: 0,
              event: 1,
              path: 1,
              sessionId: 1,
              metadata: 1,
              timestamp: 1,
            },
          },
        )
        .sort({ timestamp: -1 })
        .limit(RECENT_LIMIT)
        .toArray(),
    ]);

    const byEvent: Record<string, number> = {};
    for (const row of grouped) {
      if (isValidAnalyticsEvent(row._id)) {
        byEvent[row._id] = row.count;
      }
    }

    const recent = recentRaw.map((entry) => {
      const safeMetadata = sanitizeMetadata(entry.metadata);
      return {
        event: entry.event,
        path: normalizeAnalyticsPath(entry.path),
        sessionId: sanitizeSessionId(entry.sessionId),
        ...(safeMetadata ? { metadata: safeMetadata } : {}),
        timestamp: entry.timestamp,
      };
    });

    return NextResponse.json({ totalEvents, byEvent, recent });
  } catch (error) {
    console.error("[GET /api/analytics] Falha ao consultar métricas:", error);
    return NextResponse.json(
      {
        totalEvents: 0,
        byEvent: {},
        recent: [],
        error: "Banco indisponível para consultar métricas.",
      },
      { status: 503 },
    );
  }
}
