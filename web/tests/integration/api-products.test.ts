import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";

const mockListProducts = vi.hoisted(() => vi.fn());
const mockGetProductsCollection = vi.hoisted(() => vi.fn());
const mockIsMongoUnavailableError = vi.hoisted(() => vi.fn(() => false));
const mockRevalidateTag = vi.hoisted(() => vi.fn());
const mockRevalidatePath = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidateTag: mockRevalidateTag,
  revalidatePath: mockRevalidatePath,
}));

vi.mock("@/lib/catalog-service", () => ({
  listProducts: mockListProducts,
  PRODUCTS_CACHE_TAG: "products",
}));

vi.mock("@/lib/mongodb", () => ({
  getProductsCollection: mockGetProductsCollection,
  isMongoUnavailableError: mockIsMongoUnavailableError,
}));

import { GET, POST } from "@/app/api/products/route";

const TEST_ADMIN_TOKEN = "test-admin-secret-token";

const VALID_NEW_PRODUCT = {
  id: "bt-new-01",
  slug: "novo-serum-biotratos",
  title: "Novo Sérum Facial Biotratos 30ml",
  category: "Rosto",
  categorySlug: "rosto",
  categoryLabel: "Rosto",
  imageUrl: "/products/rosto-serum.webp",
  imageAlt: "Frasco de Novo Sérum Facial Biotratos",
  pixPrice: 89.9,
  installmentPrice: 95.0,
  installmentCount: 3,
  activeIngredients: ["Vitamina C 10%"],
  presentation: "Frasco 30ml",
  dosage: "Aplicar 3 gotas pela manhã.",
  description: "Sérum antioxidante diário.",
  requiresPrescription: false,
  inStock: true,
};

function makePostRequest(body: unknown, token?: string): NextRequest {
  const headers = new Headers({ "content-type": "application/json" });
  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }
  return new NextRequest("http://localhost:3000/api/products", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

describe("GET /api/products", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns catalog without filters", async () => {
    mockListProducts.mockResolvedValue({
      products: INITIAL_PRODUCTS,
      source: "mongodb",
    });

    const req = new NextRequest("http://localhost:3000/api/products");
    const response = await GET(req);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(mockListProducts).toHaveBeenCalledWith({
      category: undefined,
      query: undefined,
    });
    expect(body.source).toBe("mongodb");
    expect(body.products).toHaveLength(INITIAL_PRODUCTS.length);
  });

  it("forwards category and q query params to listProducts", async () => {
    const subset = INITIAL_PRODUCTS.filter((p) => p.categorySlug === "cabelo");
    mockListProducts.mockResolvedValue({
      products: subset,
      source: "fallback",
    });

    const req = new NextRequest(
      "http://localhost:3000/api/products?category=cabelo&q=biotina",
    );
    const response = await GET(req);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(mockListProducts).toHaveBeenCalledWith({
      category: "cabelo",
      query: "biotina",
    });
    expect(body.products).toEqual(subset);
  });
});

describe("POST /api/products", () => {
  const originalToken = process.env.ADMIN_API_TOKEN;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_API_TOKEN = TEST_ADMIN_TOKEN;
  });

  afterEach(() => {
    if (originalToken === undefined) {
      delete process.env.ADMIN_API_TOKEN;
    } else {
      process.env.ADMIN_API_TOKEN = originalToken;
    }
  });

  it("returns 401 when admin token is missing or invalid", async () => {
    const response = await POST(makePostRequest(VALID_NEW_PRODUCT));
    expect(response.status).toBe(401);
  });

  it("returns 400 when required core fields are missing", async () => {
    const response = await POST(
      makePostRequest({ title: "Sem ID" }, TEST_ADMIN_TOKEN),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/obrigatórios/i);
  });

  it("returns 400 when categorySlug is invalid", async () => {
    const response = await POST(
      makePostRequest(
        { ...VALID_NEW_PRODUCT, categorySlug: "categoria-inexistente" },
        TEST_ADMIN_TOKEN,
      ),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/categorySlug inválido/i);
  });

  it("returns 400 when creating a new product without full required fields", async () => {
    const findOne = vi.fn().mockResolvedValue(null);
    const updateOne = vi.fn();
    mockGetProductsCollection.mockResolvedValue({ findOne, updateOne });

    const response = await POST(
      makePostRequest(
        { id: "bt-incomplete-01", title: "Incompleto", categorySlug: "rosto" },
        TEST_ADMIN_TOKEN,
      ),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/Campos obrigatórios ausentes/i);
    expect(updateOne).not.toHaveBeenCalled();
  });

  it("upserts a valid product and returns 201 while revalidating caches", async () => {
    const findOne = vi.fn().mockResolvedValue(null);
    const updateOne = vi.fn().mockResolvedValue({ acknowledged: true });
    mockGetProductsCollection.mockResolvedValue({ findOne, updateOne });

    const response = await POST(
      makePostRequest(VALID_NEW_PRODUCT, TEST_ADMIN_TOKEN),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toEqual({ ok: true, id: "bt-new-01" });
    expect(updateOne).toHaveBeenCalledWith(
      { id: "bt-new-01" },
      { $set: expect.objectContaining({ id: "bt-new-01", title: VALID_NEW_PRODUCT.title }) },
      { upsert: true },
    );
    expect(mockRevalidateTag).toHaveBeenCalledWith("products", { expire: 0 });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/loja");
  });
});
