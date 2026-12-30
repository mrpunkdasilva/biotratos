import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { listProducts, PRODUCTS_CACHE_TAG } from "@/lib/catalog-service";
import { getProductsCollection, isMongoUnavailableError } from "@/lib/mongodb";
import { readJsonWithLimit } from "@/lib/request-body";
import type { BiotratosProduct, CategorySlug } from "@/lib/types";

const MAX_BODY_BYTES = 32_768;
const MAX_ID_LENGTH = 80;
const MAX_TITLE_LENGTH = 200;
const MAX_SLUG_LENGTH = 120;
const MAX_CATEGORY_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_IMAGE_URL_LENGTH = 500;
const MAX_IMAGE_ALT_LENGTH = 300;
const MAX_PRESENTATION_LENGTH = 200;
const MAX_DOSAGE_LENGTH = 200;
const MAX_BADGES_COUNT = 10;
const MAX_BADGE_LENGTH = 80;
const MAX_INGREDIENTS_COUNT = 30;
const MAX_INGREDIENT_LENGTH = 120;
const MAX_SWATCHES_COUNT = 20;
const MAX_SWATCH_ID_LENGTH = 80;
const MAX_SWATCH_LABEL_LENGTH = 80;

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const ALLOWED_CATEGORIES: ReadonlySet<CategorySlug> = new Set([
  "cabelo",
  "rosto",
  "pes-e-unhas",
  "dores-e-articulacoes",
  "emagrecedores",
  "estimulantes-e-energeticos",
  "imunidade",
  "saude-e-bem-estar",
  "manipulacao",
]);

const STRING_FIELD_LIMITS = {
  slug: MAX_SLUG_LENGTH,
  category: MAX_CATEGORY_LENGTH,
  categoryLabel: MAX_CATEGORY_LENGTH,
  imageUrl: MAX_IMAGE_URL_LENGTH,
  hoverImageUrl: MAX_IMAGE_URL_LENGTH,
  imageAlt: MAX_IMAGE_ALT_LENGTH,
  presentation: MAX_PRESENTATION_LENGTH,
  dosage: MAX_DOSAGE_LENGTH,
  description: MAX_DESCRIPTION_LENGTH,
} as const;

type ValidatedStringField = keyof typeof STRING_FIELD_LIMITS;

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isSafeImageUrl(value: string): boolean {
  if (!value || value.length > MAX_IMAGE_URL_LENGTH) {
    return false;
  }
  if (/[\u0000-\u001f\u007f\\]/.test(value)) {
    return false;
  }
  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }
  if (value.startsWith("https://")) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }
  return false;
}

function isValidSwatches(
  value: unknown,
): value is NonNullable<BiotratosProduct["swatches"]> {
  if (!Array.isArray(value) || value.length > MAX_SWATCHES_COUNT) {
    return false;
  }
  return value.every((swatch) => {
    if (!swatch || typeof swatch !== "object" || Array.isArray(swatch)) {
      return false;
    }
    const candidate = swatch as Record<string, unknown>;
    if (
      typeof candidate.id !== "string" ||
      typeof candidate.label !== "string" ||
      typeof candidate.colorHex !== "string"
    ) {
      return false;
    }
    const id = candidate.id.trim();
    const label = candidate.label.trim();
    const colorHex = candidate.colorHex.trim();
    if (
      !id ||
      id.length > MAX_SWATCH_ID_LENGTH ||
      !label ||
      label.length > MAX_SWATCH_LABEL_LENGTH ||
      !HEX_COLOR_PATTERN.test(colorHex)
    ) {
      return false;
    }
    if (candidate.imageUrl !== undefined) {
      if (
        typeof candidate.imageUrl !== "string" ||
        !isSafeImageUrl(candidate.imageUrl.trim())
      ) {
        return false;
      }
    }
    return true;
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? undefined;
  const query = searchParams.get("q") ?? undefined;

  const result = await listProducts({ category, query });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return unauthorizedResponse();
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
      { error: "Dados do produto inválidos." },
      { status: 400 },
    );
  }

  const body = rawBody as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const categorySlug =
    typeof body.categorySlug === "string" ? body.categorySlug.trim() : "";

  if (!id || !title || !categorySlug) {
    return NextResponse.json(
      { error: "Campos obrigatórios: id, title e categorySlug." },
      { status: 400 },
    );
  }

  if (id.length > MAX_ID_LENGTH || id.startsWith("$") || id.includes("\0")) {
    return NextResponse.json(
      { error: "Identificador de produto inválido." },
      { status: 400 },
    );
  }

  if (title.length > MAX_TITLE_LENGTH) {
    return NextResponse.json(
      { error: `Título deve ter no máximo ${MAX_TITLE_LENGTH} caracteres.` },
      { status: 400 },
    );
  }

  if (!ALLOWED_CATEGORIES.has(categorySlug as CategorySlug)) {
    return NextResponse.json(
      { error: "categorySlug inválido." },
      { status: 400 },
    );
  }

  if (body.pixPrice !== undefined && !isFiniteNonNegative(body.pixPrice)) {
    return NextResponse.json(
      { error: "pixPrice deve ser um número finito maior ou igual a zero." },
      { status: 400 },
    );
  }

  if (
    body.installmentPrice !== undefined &&
    !isFiniteNonNegative(body.installmentPrice)
  ) {
    return NextResponse.json(
      {
        error:
          "installmentPrice deve ser um número finito maior ou igual a zero.",
      },
      { status: 400 },
    );
  }

  if (
    body.originalPrice !== undefined &&
    !isFiniteNonNegative(body.originalPrice)
  ) {
    return NextResponse.json(
      {
        error: "originalPrice deve ser um número finito maior ou igual a zero.",
      },
      { status: 400 },
    );
  }

  if (
    body.installmentCount !== undefined &&
    !isNonNegativeInteger(body.installmentCount)
  ) {
    return NextResponse.json(
      { error: "installmentCount deve ser um inteiro maior ou igual a zero." },
      { status: 400 },
    );
  }

  if (
    body.rating !== undefined &&
    (typeof body.rating !== "number" ||
      !Number.isFinite(body.rating) ||
      body.rating < 0 ||
      body.rating > 5)
  ) {
    return NextResponse.json(
      { error: "rating deve ser um número entre 0 e 5." },
      { status: 400 },
    );
  }

  if (body.reviewCount !== undefined && !isNonNegativeInteger(body.reviewCount)) {
    return NextResponse.json(
      { error: "reviewCount deve ser um inteiro maior ou igual a zero." },
      { status: 400 },
    );
  }

  const updateFields: Partial<BiotratosProduct> = {
    id,
    title,
    categorySlug: categorySlug as CategorySlug,
  };

  for (const field of Object.keys(STRING_FIELD_LIMITS) as ValidatedStringField[]) {
    const value = body[field];
    if (value !== undefined) {
      if (typeof value !== "string") {
        return NextResponse.json(
          { error: `Campo ${field} deve ser uma string.` },
          { status: 400 },
        );
      }
      const trimmed = value.trim();
      const limit = STRING_FIELD_LIMITS[field];
      if (trimmed.length > limit) {
        return NextResponse.json(
          { error: `Campo ${field} deve ter no máximo ${limit} caracteres.` },
          { status: 400 },
        );
      }
      if (
        (field === "imageUrl" || field === "hoverImageUrl") &&
        trimmed.length > 0 &&
        !isSafeImageUrl(trimmed)
      ) {
        return NextResponse.json(
          {
            error: `Campo ${field} deve ser um caminho relativo iniciado com "/" ou uma URL https:// válida.`,
          },
          { status: 400 },
        );
      }
      updateFields[field] = trimmed;
    }
  }

  const booleanFields = [
    "freeShipping",
    "requiresPrescription",
    "inStock",
    "featured",
  ] as const;

  for (const field of booleanFields) {
    const value = body[field];
    if (value !== undefined) {
      if (typeof value !== "boolean") {
        return NextResponse.json(
          { error: `Campo ${field} deve ser booleano.` },
          { status: 400 },
        );
      }
      updateFields[field] = value;
    }
  }

  if (body.badges !== undefined) {
    if (!isStringArray(body.badges)) {
      return NextResponse.json(
        { error: "Campo badges deve ser uma lista de textos." },
        { status: 400 },
      );
    }
    if (body.badges.length > MAX_BADGES_COUNT) {
      return NextResponse.json(
        { error: `Campo badges aceita no máximo ${MAX_BADGES_COUNT} itens.` },
        { status: 400 },
      );
    }
    const normalizedBadges = body.badges.map((badge) => badge.trim());
    if (
      normalizedBadges.some(
        (badge) => !badge || badge.length > MAX_BADGE_LENGTH,
      )
    ) {
      return NextResponse.json(
        {
          error: `Cada item de badges deve ter entre 1 e ${MAX_BADGE_LENGTH} caracteres.`,
        },
        { status: 400 },
      );
    }
    updateFields.badges = normalizedBadges;
  }

  if (body.activeIngredients !== undefined) {
    if (!isStringArray(body.activeIngredients)) {
      return NextResponse.json(
        { error: "Campo activeIngredients deve ser uma lista de textos." },
        { status: 400 },
      );
    }
    if (body.activeIngredients.length > MAX_INGREDIENTS_COUNT) {
      return NextResponse.json(
        {
          error: `Campo activeIngredients aceita no máximo ${MAX_INGREDIENTS_COUNT} itens.`,
        },
        { status: 400 },
      );
    }
    const normalizedIngredients = body.activeIngredients.map((item) =>
      item.trim(),
    );
    if (
      normalizedIngredients.some(
        (item) => !item || item.length > MAX_INGREDIENT_LENGTH,
      )
    ) {
      return NextResponse.json(
        {
          error: `Cada item de activeIngredients deve ter entre 1 e ${MAX_INGREDIENT_LENGTH} caracteres.`,
        },
        { status: 400 },
      );
    }
    updateFields.activeIngredients = normalizedIngredients;
  }

  if (body.swatches !== undefined) {
    if (!isValidSwatches(body.swatches)) {
      return NextResponse.json(
        { error: "Campo swatches inválido." },
        { status: 400 },
      );
    }
    updateFields.swatches = body.swatches.map((swatch) => ({
      id: swatch.id.trim(),
      label: swatch.label.trim(),
      colorHex: swatch.colorHex.trim(),
      ...(swatch.imageUrl !== undefined
        ? { imageUrl: swatch.imageUrl.trim() }
        : {}),
    }));
  }

  if (body.pixPrice !== undefined) {
    updateFields.pixPrice = body.pixPrice as number;
  }
  if (body.installmentPrice !== undefined) {
    updateFields.installmentPrice = body.installmentPrice as number;
  }
  if (body.originalPrice !== undefined) {
    updateFields.originalPrice = body.originalPrice as number;
  }
  if (body.installmentCount !== undefined) {
    updateFields.installmentCount = body.installmentCount as number;
  }
  if (body.rating !== undefined) {
    updateFields.rating = body.rating as number;
  }
  if (body.reviewCount !== undefined) {
    updateFields.reviewCount = body.reviewCount as number;
  }

  try {
    const col = await getProductsCollection();
    const existing = await col.findOne({ id }, { projection: { _id: 1 } });

    if (!existing) {
      const missingFields: string[] = [];
      const requiredNonEmptyStrings = [
        "slug",
        "category",
        "categoryLabel",
        "description",
        "imageUrl",
        "imageAlt",
        "presentation",
        "dosage",
      ] as const;

      for (const field of requiredNonEmptyStrings) {
        const value = updateFields[field];
        if (typeof value !== "string" || value.length === 0) {
          missingFields.push(field);
        }
      }

      if (updateFields.pixPrice === undefined) {
        missingFields.push("pixPrice");
      }
      if (updateFields.installmentPrice === undefined) {
        missingFields.push("installmentPrice");
      }
      if (
        !Array.isArray(updateFields.activeIngredients) ||
        updateFields.activeIngredients.length === 0
      ) {
        missingFields.push("activeIngredients");
      }
      if (typeof updateFields.requiresPrescription !== "boolean") {
        missingFields.push("requiresPrescription");
      }
      if (typeof updateFields.inStock !== "boolean") {
        missingFields.push("inStock");
      }

      if (missingFields.length > 0) {
        return NextResponse.json(
          {
            error: `Campos obrigatórios ausentes ou inválidos para criação de produto: ${missingFields.join(", ")}.`,
          },
          { status: 400 },
        );
      }
    }

    await col.updateOne({ id }, { $set: updateFields }, { upsert: true });

    revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/loja");

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/products] Falha ao salvar produto:", error);
    if (isMongoUnavailableError(error)) {
      return NextResponse.json(
        { error: "Banco indisponível para salvar o produto no momento." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Falha ao salvar produto." },
      { status: 500 },
    );
  }
}
