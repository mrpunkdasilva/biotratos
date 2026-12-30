import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetDb = vi.hoisted(() => vi.fn());

vi.mock("@/lib/mongodb", () => ({
  getDb: mockGetDb,
}));

import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 when MongoDB ping succeeds", async () => {
    const ping = vi.fn().mockResolvedValue({ ok: 1 });
    mockGetDb.mockResolvedValue({ admin: () => ({ ping }) });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ status: "ok", database: "connected" });
    expect(ping).toHaveBeenCalledOnce();
  });

  it("returns 503 when MongoDB is disconnected", async () => {
    mockGetDb.mockRejectedValue(new Error("ECONNREFUSED"));

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "degraded",
      database: "disconnected",
      error: "ECONNREFUSED",
    });
  });

  it("returns 503 with 'Unknown error' for non-Error throws", async () => {
    mockGetDb.mockRejectedValue("boom");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("degraded");
    expect(body.database).toBe("disconnected");
    expect(body.error).toBe("Unknown error");
  });
});
