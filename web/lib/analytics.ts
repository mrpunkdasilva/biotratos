import type {
  AnalyticsEventName,
  AnalyticsEventRecord,
  AnalyticsMetadataValue,
} from "./types";

export const ANALYTICS_EVENTS = [
  "page_view",
  "view_product",
  "add_to_cart",
  "search_catalog",
  "filter_catalog",
  "compare_product",
  "begin_checkout",
  "order_created",
  "quote_created",
  "whatsapp_click",
  "cep_lookup",
] as const satisfies readonly AnalyticsEventName[];

const ANALYTICS_EVENT_SET: ReadonlySet<string> = new Set(ANALYTICS_EVENTS);

const FORBIDDEN_PII_KEYS = [
  "phone",
  "whatsapp",
  "email",
  "name",
  "address",
  "cpf",
  "prescription",
  "notes",
] as const;

const UNSAFE_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const SESSION_STORAGE_KEY = "biotratos_analytics_sid";
const MAX_METADATA_KEYS = 20;
const MAX_STRING_LENGTH = 200;
const MAX_PATH_LENGTH = 200;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function isValidAnalyticsEvent(
  value: unknown,
): value is AnalyticsEventName {
  return typeof value === "string" && ANALYTICS_EVENT_SET.has(value);
}

function isForbiddenMetadataKey(key: string): boolean {
  const normalized = key.trim().toLowerCase();
  if (!normalized || normalized.length > 60) {
    return true;
  }
  if (
    UNSAFE_OBJECT_KEYS.has(normalized) ||
    normalized.startsWith("$") ||
    normalized.includes(".") ||
    normalized.includes("\0")
  ) {
    return true;
  }
  return FORBIDDEN_PII_KEYS.some((forbidden) => normalized.includes(forbidden));
}

export function sanitizeMetadata(
  metadata?: Record<string, unknown>,
): Record<string, AnalyticsMetadataValue> | undefined {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return undefined;
  }

  const sanitized: Record<string, AnalyticsMetadataValue> = {};
  let count = 0;

  for (const [rawKey, rawValue] of Object.entries(metadata)) {
    if (count >= MAX_METADATA_KEYS) {
      break;
    }
    const key = rawKey.trim();
    if (isForbiddenMetadataKey(key)) {
      continue;
    }

    if (typeof rawValue === "string") {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        continue;
      }
      sanitized[key] = trimmed.slice(0, MAX_STRING_LENGTH);
      count += 1;
    } else if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
      sanitized[key] = rawValue;
      count += 1;
    } else if (typeof rawValue === "boolean") {
      sanitized[key] = rawValue;
      count += 1;
    }
  }

  return count > 0 ? sanitized : undefined;
}

export function normalizeAnalyticsPath(rawPath?: string): string {
  if (typeof rawPath !== "string") {
    return "/";
  }
  const withoutQuery = rawPath.split("?")[0]?.split("#")[0]?.trim() ?? "";
  if (!withoutQuery) {
    return "/";
  }
  const withLeadingSlash = withoutQuery.startsWith("/")
    ? withoutQuery
    : `/${withoutQuery}`;
  return withLeadingSlash.slice(0, MAX_PATH_LENGTH);
}

function generateAnonymousSessionId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `sid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const created = generateAnonymousSessionId();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return "anonymous";
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  metadata?: Record<string, AnalyticsMetadataValue>,
  path?: string,
): void {
  if (typeof window === "undefined" || !isValidAnalyticsEvent(event)) {
    return;
  }

  try {
    const sanitizedMetadata = sanitizeMetadata(metadata);
    const resolvedPath = normalizeAnalyticsPath(path ?? window.location.pathname);
    const sessionId = getOrCreateSessionId();
    const timestamp = new Date().toISOString();

    const payload: AnalyticsEventRecord = {
      event,
      path: resolvedPath,
      sessionId,
      ...(sanitizedMetadata ? { metadata: sanitizedMetadata } : {}),
      timestamp,
    };

    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ ...payload });

    const body = JSON.stringify(payload);
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([body], { type: "application/json" });
      const queued = navigator.sendBeacon("/api/analytics", blob);
      if (queued) {
        return;
      }
    }

    if (typeof fetch === "function") {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Analytics must never interrupt the user experience.
  }
}
