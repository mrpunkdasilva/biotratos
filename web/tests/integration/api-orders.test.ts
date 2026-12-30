import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BiotratosProduct } from "@/lib/types";

const mockGetOrdersCollection = vi.hoisted(() => vi.fn());
const mockGetProductsCollection = vi.hoisted(() => vi.fn());
const mockIsMongoUnavailableError = vi.hoisted(() => vi.fn(() => false));

vi.mock("@/lib/mongodb", () => ({
  getOrdersCollection: mockGetOrdersCollection,
  getProductsCollection: mockGetProductsCollection,
  isMongoUnavailableError: mockIsMongoUnavailableError,
}));

import { POST } from "@/app/api/orders/route";

const CATALOG_PRODUCT: BiotratosProduct = {
  id: "bt-cab-01",
  slug: "tonico-capilar-antiqueda-biotina-minoxidil",
  title: "Tônico Capilar Antiqueda Biotina + Auxina Tricógena 100ml",
  category: "Cabelo",
  categorySlug: "cabelo",
  categoryLabel: "Cabelo",
  imageUrl: "/products/cabelo-tonico.webp",
  imageAlt: "Frasco âmbar",
  pixPrice: 68.9,
  installmentPrice: 72.5,
  installmentCount: 3,
  badges: [],
  rating: 4.9,
  reviewCount: 38,
  activeIngredients: ["Auxina Tricógena 10%"],
  presentation: "Frasco 100ml",
  dosage: "20 gotas à noite",
  description: "Tônico capilar.",
  requiresPrescription: false,
  inStock: true,
};

function makeOrderRequest(body: unknown, ip = "127.0.0.1"): NextRequest {
  return new NextRequest("http://localhost:3000/api/orders", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/orders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global._biotratosRateLimitStore?.clear();
  });

  it("returns 400 when customerName, customerPhone, or items are missing", async () => {
    const response = await POST(
      makeOrderRequest({
        customerName: "",
        customerPhone: "",
        fulfillmentMethod: "pickup",
        items: [],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/nome, WhatsApp/i);
  });

  it("returns 400 when fulfillmentMethod is delivery without deliveryAddress", async () => {
    const response = await POST(
      makeOrderRequest({
        customerName: "Maria Silva",
        customerPhone: "(11) 98888-7777",
        fulfillmentMethod: "delivery",
        deliveryAddress: "   ",
        items: [{ id: "bt-cab-01", quantity: 1 }],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/endereço para entrega/i);
  });

  it("returns 400 when attempting to order a prescription-only product directly", async () => {
    const rxProduct: BiotratosProduct = {
      ...CATALOG_PRODUCT,
      id: "bt-man-01",
      title: "Fórmula Manipulada Personalizada",
      requiresPrescription: true,
      pixPrice: 0,
    };
    mockGetProductsCollection.mockResolvedValue({
      find: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([rxProduct]),
      }),
    });

    const response = await POST(
      makeOrderRequest({
        customerName: "João",
        customerPhone: "(11) 98888-7777",
        fulfillmentMethod: "pickup",
        items: [{ id: "bt-man-01", quantity: 1 }],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/receita médica/i);
  });

  it("creates a pickup order with zero delivery fee, BT- order number, and WhatsApp URL", async () => {
    const insertOne = vi.fn().mockResolvedValue({ acknowledged: true });
    mockGetProductsCollection.mockResolvedValue({
      find: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([CATALOG_PRODUCT]),
      }),
    });
    mockGetOrdersCollection.mockResolvedValue({ insertOne });

    const response = await POST(
      makeOrderRequest({
        customerName: "Maria Silva",
        customerPhone: "(11) 98888-7777",
        fulfillmentMethod: "pickup",
        items: [{ id: "bt-cab-01", quantity: 2 }],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.order.orderNumber).toMatch(/^BT-\d{6}-[A-F0-9]{8}$/);
    expect(body.order.subtotal).toBe(137.8);
    expect(body.order.deliveryFee).toBe(0);
    expect(body.order.total).toBe(137.8);
    expect(body.order.status).toBe("recebido");
    expect(insertOne).toHaveBeenCalledOnce();

    const parsedWa = new URL(body.whatsappUrl);
    expect(parsedWa.origin).toBe("https://wa.me");
    const decodedText = parsedWa.searchParams.get("text") ?? "";
    expect(decodedText).toContain(body.order.orderNumber);
    expect(decodedText).toContain("Retirada");
    expect(decodedText).toContain("137,80");
  });

  it("creates a delivery order adding the R$ 12 fee to the server-computed subtotal", async () => {
    const insertOne = vi.fn().mockResolvedValue({ acknowledged: true });
    mockGetProductsCollection.mockResolvedValue({
      find: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([CATALOG_PRODUCT]),
      }),
    });
    mockGetOrdersCollection.mockResolvedValue({ insertOne });

    const address = "Av. Quatorze de Dezembro, 226 • Centro • Caieiras - SP";
    const response = await POST(
      makeOrderRequest({
        customerName: "Carlos Souza",
        customerPhone: "(11) 97777-6666",
        fulfillmentMethod: "delivery",
        deliveryAddress: address,
        items: [{ id: "bt-cab-01", quantity: 1 }],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.order.orderNumber).toMatch(/^BT-\d{6}-[A-F0-9]{8}$/);
    expect(body.order.subtotal).toBe(68.9);
    expect(body.order.deliveryFee).toBe(12);
    expect(body.order.total).toBe(80.9);
    expect(body.order.deliveryAddress).toBe(address);
    expect(insertOne).toHaveBeenCalledOnce();

    const decodedText = new URL(body.whatsappUrl).searchParams.get("text") ?? "";
    expect(decodedText).toContain(body.order.orderNumber);
    expect(decodedText).toContain(address);
    expect(decodedText).toContain("80,90");
  });
});
