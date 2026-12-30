import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";
import { SITE_CONFIG } from "@/lib/site-config";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

describe("INITIAL_PRODUCTS catalog seed", () => {
  it("contains unique id and slug values for every product", () => {
    const ids = INITIAL_PRODUCTS.map((p) => p.id);
    const slugs = INITIAL_PRODUCTS.map((p) => p.slug);

    expect(INITIAL_PRODUCTS.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(INITIAL_PRODUCTS.length);
    expect(new Set(slugs).size).toBe(INITIAL_PRODUCTS.length);
  });

  it("references existing local /products/*.webp image files", () => {
    for (const product of INITIAL_PRODUCTS) {
      expect(product.imageUrl).toMatch(/^\/products\/[a-z0-9-]+\.webp$/);
      const diskPath = path.join(PUBLIC_DIR, product.imageUrl);
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });

  it("has positive prices for all ready-to-buy items", () => {
    const readyItems = INITIAL_PRODUCTS.filter((p) => !p.requiresPrescription);
    expect(readyItems.length).toBeGreaterThan(0);

    for (const product of readyItems) {
      expect(product.pixPrice).toBeGreaterThan(0);
      expect(product.installmentPrice).toBeGreaterThan(0);
      expect(product.installmentCount).toBeGreaterThanOrEqual(1);
    }
  });

  it("marks manipulation item as requiring a prescription", () => {
    const manipulationItems = INITIAL_PRODUCTS.filter(
      (p) => p.categorySlug === "manipulacao",
    );

    expect(manipulationItems.length).toBeGreaterThan(0);
    for (const item of manipulationItems) {
      expect(item.requiresPrescription).toBe(true);
      expect(item.pixPrice).toBe(0);
    }
  });

  it("covers all 9 non-'todos' pharmacy categories from SITE_CONFIG", () => {
    const seededCategories = new Set(
      INITIAL_PRODUCTS.map((p) => p.categorySlug),
    );
    const expectedCategories = SITE_CONFIG.departments
      .map((d) => d.id)
      .filter((id) => id !== "todos");

    expect(expectedCategories).toHaveLength(9);
    for (const category of expectedCategories) {
      expect(seededCategories.has(category)).toBe(true);
    }
  });

  it("uses softened category labels on seeded weight control and energy products", () => {
    const weightProduct = INITIAL_PRODUCTS.find(
      (p) => p.categorySlug === "emagrecedores",
    );
    const energyProduct = INITIAL_PRODUCTS.find(
      (p) => p.categorySlug === "estimulantes-e-energeticos",
    );

    expect(weightProduct?.categoryLabel).toBe("Controle de peso");
    expect(energyProduct?.categoryLabel).toBe("Energia e disposição");
  });
});
