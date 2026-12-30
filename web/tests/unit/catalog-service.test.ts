import { beforeEach, describe, expect, it, vi } from "vitest";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";
import type { BiotratosProduct } from "@/lib/types";

const mockGetProductsCollection = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

vi.mock("@/lib/mongodb", () => ({
  getProductsCollection: mockGetProductsCollection,
}));

import { escapeRegex, listProducts } from "@/lib/catalog-service";

function makeProduct(overrides: Partial<BiotratosProduct> = {}): BiotratosProduct {
  return {
    id: "bt-test-01",
    slug: "produto-teste",
    title: "Sérum Teste Vitamina C",
    category: "Rosto",
    categorySlug: "rosto",
    categoryLabel: "Rosto",
    imageUrl: "/products/rosto-serum.webp",
    imageAlt: "Sérum Teste",
    pixPrice: 55.0,
    installmentPrice: 60.0,
    installmentCount: 2,
    badges: [],
    rating: 4.8,
    reviewCount: 10,
    activeIngredients: ["Vitamina C 10%", "Ácido Hialurônico"],
    presentation: "Frasco 30ml",
    dosage: "Aplicar à noite",
    description: "Fórmula de teste para cuidados faciais.",
    requiresPrescription: false,
    inStock: true,
    ...overrides,
  };
}

function mockCollectionWith(docs: BiotratosProduct[]) {
  const toArray = vi.fn().mockResolvedValue(docs);
  const find = vi.fn().mockReturnValue({ toArray });
  mockGetProductsCollection.mockResolvedValue({ find });
  return { find, toArray };
}

describe("catalog-service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("escapes special regex characters", () => {
    expect(escapeRegex("vit.+c*(10%)[a]")).toBe("vit\\.\\+c\\*\\(10%\\)\\[a\\]");
  });

  it("reads products from MongoDB when collection is populated", async () => {
    const dbDocs = [
      makeProduct({ id: "db-1", title: "Produto DB 1", categorySlug: "rosto" }),
      makeProduct({
        id: "db-2",
        title: "Tônico DB 2",
        categorySlug: "cabelo",
        categoryLabel: "Cabelo",
      }),
    ];
    const { find } = mockCollectionWith(dbDocs);

    const result = await listProducts();

    expect(find).toHaveBeenCalledWith({}, { projection: { _id: 0 } });
    expect(result.source).toBe("mongodb");
    expect(result.products).toEqual(dbDocs);
  });

  it("falls back to INITIAL_PRODUCTS when MongoDB collection is empty", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockCollectionWith([]);

    const result = await listProducts();

    expect(result.source).toBe("fallback");
    expect(result.products).toEqual(INITIAL_PRODUCTS);
    expect(warnSpy).toHaveBeenCalledWith(
      "[catalog-service] Falling back to seed catalog:",
      "Products collection is empty.",
    );

    warnSpy.mockRestore();
  });

  it("filters MongoDB results by categorySlug and ignores 'todos'", async () => {
    const dbDocs = [
      makeProduct({ id: "db-1", categorySlug: "rosto" }),
      makeProduct({
        id: "db-2",
        categorySlug: "cabelo",
        categoryLabel: "Cabelo",
      }),
    ];
    mockCollectionWith(dbDocs);

    const filtered = await listProducts({ category: "cabelo" });
    expect(filtered.source).toBe("mongodb");
    expect(filtered.products.map((p) => p.id)).toEqual(["db-2"]);

    const all = await listProducts({ category: "todos" });
    expect(all.source).toBe("mongodb");
    expect(all.products).toHaveLength(2);
  });

  it("filters products by case-insensitive query across title, description, categoryLabel, and activeIngredients", async () => {
    const dbDocs = [
      makeProduct({
        id: "by-title",
        title: "Elixir Capilar",
        description: "desc",
        categoryLabel: "Cabelo",
        activeIngredients: ["D-Pantenol"],
      }),
      makeProduct({
        id: "by-ingredient",
        title: "Outro",
        description: "desc",
        categoryLabel: "Imunidade",
        activeIngredients: ["Zinco Quelato 20mg"],
      }),
      makeProduct({
        id: "by-description",
        title: "Balm",
        description: "Hidratação intensa para fissuras",
        categoryLabel: "Pés e Unhas",
        activeIngredients: ["Ureia"],
      }),
    ];
    mockCollectionWith(dbDocs);

    expect((await listProducts({ query: "  elixir " })).products.map((p) => p.id)).toEqual([
      "by-title",
    ]);
    expect((await listProducts({ query: "ZINCO" })).products.map((p) => p.id)).toEqual([
      "by-ingredient",
    ]);
    expect((await listProducts({ query: "fissuras" })).products.map((p) => p.id)).toEqual([
      "by-description",
    ]);
    expect((await listProducts({ query: "imunidade" })).products.map((p) => p.id)).toEqual([
      "by-ingredient",
    ]);
  });

  it("falls back gracefully and still applies filters when MongoDB throws", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockGetProductsCollection.mockRejectedValue(new Error("Connection refused"));

    const result = await listProducts({ category: "imunidade", query: "zinco" });

    expect(result.source).toBe("fallback");
    expect(result.products.length).toBeGreaterThan(0);
    expect(result.products.every((p) => p.categorySlug === "imunidade")).toBe(
      true,
    );
    expect(warnSpy).toHaveBeenCalledWith(
      "[catalog-service] Falling back to seed catalog:",
      "Connection refused",
    );

    warnSpy.mockRestore();
  });
});
