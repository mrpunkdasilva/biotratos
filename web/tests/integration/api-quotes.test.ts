import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetQuotesCollection = vi.hoisted(() => vi.fn());
const mockIsMongoUnavailableError = vi.hoisted(() => vi.fn(() => false));

vi.mock("@/lib/mongodb", () => ({
  getQuotesCollection: mockGetQuotesCollection,
  isMongoUnavailableError: mockIsMongoUnavailableError,
}));

import { POST } from "@/app/api/quotes/route";

function makeQuoteRequest(body: unknown, ip = "127.0.0.1"): NextRequest {
  return new NextRequest("http://localhost:3000/api/quotes", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/quotes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global._biotratosRateLimitStore?.clear();
  });

  it("returns 400 when required fields are missing", async () => {
    const response = await POST(
      makeQuoteRequest({
        customerName: "Ana",
        customerPhone: "",
        formulaDescription: "",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/nome, WhatsApp/i);
  });

  it("returns 400 when fulfillmentMethod is invalid", async () => {
    const response = await POST(
      makeQuoteRequest({
        customerName: "Ana",
        customerPhone: "(11) 99999-0000",
        formulaDescription: "Biotina 5mg - 60 cápsulas",
        fulfillmentMethod: "drone",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/Modalidade de recebimento inválida/i);
  });

  it("persists a quote with protocol REC-... and returns a whatsappUrl containing it", async () => {
    const insertOne = vi.fn().mockResolvedValue({ acknowledged: true });
    mockGetQuotesCollection.mockResolvedValue({ insertOne });

    const response = await POST(
      makeQuoteRequest({
        customerName: "Ana Paula",
        customerPhone: "(11) 99999-1111",
        customerEmail: "ana@example.com",
        formulaDescription: "Minoxidil 5% loção 100ml",
        fulfillmentMethod: "delivery",
        notes: "Sem propilenoglicol",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.quote.protocol).toMatch(/^REC-\d{6}-[A-F0-9]{8}$/);
    expect(body.quote.status).toBe("pendente");
    expect(body.quote.fulfillmentMethod).toBe("delivery");
    expect(body.quote.customerEmail).toBe("ana@example.com");
    expect(insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        protocol: body.quote.protocol,
        customerName: "Ana Paula",
        formulaDescription: "Minoxidil 5% loção 100ml",
      }),
    );

    const parsedWa = new URL(body.whatsappUrl);
    expect(parsedWa.origin).toBe("https://wa.me");
    const decodedText = parsedWa.searchParams.get("text") ?? "";
    expect(decodedText).toContain(body.quote.protocol);
    expect(decodedText).toContain("Minoxidil 5% loção 100ml");
    expect(decodedText).toContain("Sem propilenoglicol");
  });

  it("defaults fulfillmentMethod to pickup when omitted", async () => {
    const insertOne = vi.fn().mockResolvedValue({ acknowledged: true });
    mockGetQuotesCollection.mockResolvedValue({ insertOne });

    const response = await POST(
      makeQuoteRequest({
        customerName: "Pedro",
        customerPhone: "(11) 98888-2222",
        formulaDescription: "Magnésio L-Treonato 500mg",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.quote.fulfillmentMethod).toBe("pickup");
    expect(body.quote.protocol).toMatch(/^REC-\d{6}-[A-F0-9]{8}$/);
  });
});
