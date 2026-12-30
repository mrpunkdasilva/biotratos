import { NextResponse } from "next/server";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const MAX_BUCKETS = 2000;

declare global {
  var _biotratosRateLimitStore: Map<string, RateLimitBucket> | undefined;
}

function getStore(): Map<string, RateLimitBucket> {
  if (!global._biotratosRateLimitStore) {
    global._biotratosRateLimitStore = new Map<string, RateLimitBucket>();
  }
  return global._biotratosRateLimitStore;
}

function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function pruneExpiredBuckets(store: Map<string, RateLimitBucket>, now: number) {
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
  if (store.size > MAX_BUCKETS) {
    const overflow = store.size - MAX_BUCKETS;
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

/**
 * Fixed-window in-memory rate limiter for public write endpoints.
 * Protects a single Node.js instance; combine with edge WAF/Turnstile
 * in multi-instance or serverless deployments.
 */
export function checkRateLimit(
  request: Request,
  scope: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  const store = getStore();

  if (store.size >= MAX_BUCKETS / 2) {
    pruneExpiredBuckets(store, now);
  }

  const key = `${scope}:${getClientIdentifier(request)}`;
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= options.limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function rateLimitResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    {
      error:
        "Muitas solicitações em sequência. Aguarde alguns instantes e tente novamente.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}
