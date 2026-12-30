import { unstable_cache } from "next/cache";
import { INITIAL_PRODUCTS } from "./catalog-seed";
import { getProductsCollection } from "./mongodb";
import type { BiotratosProduct } from "./types";

export const PRODUCTS_CACHE_TAG = "products";

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

class EmptyCatalogError extends Error {
  constructor() {
    super("Products collection is empty.");
    this.name = "EmptyCatalogError";
  }
}

const getCachedCatalog = unstable_cache(
  async (): Promise<BiotratosProduct[]> => {
    const col = await getProductsCollection();
    const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
    if (docs.length === 0) {
      throw new EmptyCatalogError();
    }
    return docs;
  },
  ["biotratos-products-catalog"],
  {
    tags: [PRODUCTS_CACHE_TAG],
    revalidate: 300,
  },
);

function filterProducts(
  products: BiotratosProduct[],
  filters?: { category?: string; query?: string },
): BiotratosProduct[] {
  let filtered = products;
  if (filters?.category && filters.category !== "todos") {
    filtered = filtered.filter((p) => p.categorySlug === filters.category);
  }
  const trimmedQuery = filters?.query?.trim();
  if (trimmedQuery) {
    const q = trimmedQuery.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        (p.title ?? "").toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        (p.categoryLabel ?? "").toLowerCase().includes(q) ||
        (Array.isArray(p.activeIngredients) &&
          p.activeIngredients.some((ing) =>
            (ing ?? "").toLowerCase().includes(q),
          )),
    );
  }
  return filtered;
}

export async function listProducts(filters?: {
  category?: string;
  query?: string;
}): Promise<{ products: BiotratosProduct[]; source: "mongodb" | "fallback" }> {
  try {
    const docs = await getCachedCatalog();
    return { products: filterProducts(docs, filters), source: "mongodb" };
  } catch (err) {
    console.warn(
      "[catalog-service] Falling back to seed catalog:",
      err instanceof Error ? err.message : "Unknown error",
    );
    return {
      products: filterProducts(INITIAL_PRODUCTS, filters),
      source: "fallback",
    };
  }
}
