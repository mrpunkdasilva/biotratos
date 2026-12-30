import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import {
  getOrdersCollection,
  getProductsCollection,
  isMongoUnavailableError,
} from "@/lib/mongodb";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { readJsonWithLimit } from "@/lib/request-body";
import { buildWhatsAppUrl } from "@/lib/site-config";
import type {
  BiotratosProduct,
  CreateOrderInput,
  OrderItemInput,
  OrderRecord,
} from "@/lib/types";

const MAX_BODY_BYTES = 16_384;
const MAX_ITEMS = 50;
const MAX_ITEM_ID_LENGTH = 80;
const MAX_ITEM_QUANTITY = 99;
const MAX_CUSTOMER_NAME_LENGTH = 120;
const MAX_CUSTOMER_PHONE_LENGTH = 30;
const MAX_ADDRESS_LENGTH = 300;
const MAX_NOTES_LENGTH = 500;
const MAX_COUPON_LENGTH = 40;
const DELIVERY_FEE = 12;

function formatCurrencyForWhatsApp(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `BT-${datePart}-${randomPart}`;
}

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return unauthorizedResponse();
  }

  try {
    const col = await getOrdersCollection();
    const orders = await col
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("[GET /api/orders] Falha ao consultar pedidos:", error);
    return NextResponse.json(
      { error: "Banco indisponível para consultar pedidos." },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(request, "orders:post", {
    limit: 10,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.retryAfterSeconds);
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
      { error: "Dados do pedido inválidos." },
      { status: 400 },
    );
  }

  const body = rawBody as Partial<CreateOrderInput>;
  const customerName =
    typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerPhone =
    typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";

  if (!customerName || !customerPhone) {
    return NextResponse.json(
      {
        error:
          "Informe nome, WhatsApp e pelo menos um item para registrar o pedido.",
      },
      { status: 400 },
    );
  }

  if (customerName.length > MAX_CUSTOMER_NAME_LENGTH) {
    return NextResponse.json(
      { error: `Nome deve ter no máximo ${MAX_CUSTOMER_NAME_LENGTH} caracteres.` },
      { status: 400 },
    );
  }

  if (customerPhone.length > MAX_CUSTOMER_PHONE_LENGTH) {
    return NextResponse.json(
      {
        error: `WhatsApp deve ter no máximo ${MAX_CUSTOMER_PHONE_LENGTH} caracteres.`,
      },
      { status: 400 },
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      {
        error:
          "Informe nome, WhatsApp e pelo menos um item para registrar o pedido.",
      },
      { status: 400 },
    );
  }

  if (body.items.length > MAX_ITEMS) {
    return NextResponse.json(
      { error: `O pedido aceita no máximo ${MAX_ITEMS} itens.` },
      { status: 400 },
    );
  }

  if (
    body.fulfillmentMethod !== "pickup" &&
    body.fulfillmentMethod !== "delivery"
  ) {
    return NextResponse.json(
      {
        error:
          "Modalidade de recebimento inválida. Use 'pickup' ou 'delivery'.",
      },
      { status: 400 },
    );
  }

  const fulfillmentMethod = body.fulfillmentMethod;
  let deliveryAddress: string | undefined;

  if (fulfillmentMethod === "delivery") {
    if (typeof body.deliveryAddress !== "string") {
      return NextResponse.json(
        { error: "Informe o endereço para entrega." },
        { status: 400 },
      );
    }
    const trimmedAddress = body.deliveryAddress.trim();
    if (!trimmedAddress) {
      return NextResponse.json(
        { error: "Informe o endereço para entrega." },
        { status: 400 },
      );
    }
    if (trimmedAddress.length > MAX_ADDRESS_LENGTH) {
      return NextResponse.json(
        {
          error: `Endereço deve ter no máximo ${MAX_ADDRESS_LENGTH} caracteres.`,
        },
        { status: 400 },
      );
    }
    deliveryAddress = trimmedAddress;
  }

  if (
    body.prescriptionNotes !== undefined &&
    typeof body.prescriptionNotes !== "string"
  ) {
    return NextResponse.json(
      { error: "Observações inválidas." },
      { status: 400 },
    );
  }
  const prescriptionNotes = body.prescriptionNotes?.trim() || undefined;
  if (prescriptionNotes && prescriptionNotes.length > MAX_NOTES_LENGTH) {
    return NextResponse.json(
      {
        error: `Observações devem ter no máximo ${MAX_NOTES_LENGTH} caracteres.`,
      },
      { status: 400 },
    );
  }

  if (body.couponCode !== undefined && typeof body.couponCode !== "string") {
    return NextResponse.json({ error: "Cupom inválido." }, { status: 400 });
  }
  const couponCode = body.couponCode?.trim() || undefined;
  if (couponCode && couponCode.length > MAX_COUPON_LENGTH) {
    return NextResponse.json(
      { error: `Cupom deve ter no máximo ${MAX_COUPON_LENGTH} caracteres.` },
      { status: 400 },
    );
  }

  const requestedItems: Array<{ id: string; quantity: number }> = [];
  const seenIds = new Set<string>();

  for (const rawItem of body.items) {
    if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
      return NextResponse.json(
        { error: "Item do pedido inválido." },
        { status: 400 },
      );
    }

    const itemId = typeof rawItem.id === "string" ? rawItem.id.trim() : "";
    if (
      !itemId ||
      itemId.length > MAX_ITEM_ID_LENGTH ||
      itemId.startsWith("$") ||
      itemId.includes("\0")
    ) {
      return NextResponse.json(
        { error: "Item sem identificador válido." },
        { status: 400 },
      );
    }

    if (seenIds.has(itemId)) {
      return NextResponse.json(
        { error: `Item duplicado no pedido: ${itemId}.` },
        { status: 400 },
      );
    }

    if (
      typeof rawItem.quantity !== "number" ||
      !Number.isInteger(rawItem.quantity) ||
      rawItem.quantity < 1 ||
      rawItem.quantity > MAX_ITEM_QUANTITY
    ) {
      return NextResponse.json(
        {
          error: `Quantidade inválida para o produto ${itemId}. Use um número inteiro entre 1 e ${MAX_ITEM_QUANTITY}.`,
        },
        { status: 400 },
      );
    }

    seenIds.add(itemId);
    requestedItems.push({ id: itemId, quantity: rawItem.quantity });
  }

  const uniqueIds = Array.from(seenIds);
  let catalogProducts: BiotratosProduct[];
  try {
    const productsCol = await getProductsCollection();
    catalogProducts = await productsCol
      .find({ id: { $in: uniqueIds } }, { projection: { _id: 0 } })
      .toArray();
  } catch (error) {
    console.error(
      "[POST /api/orders] Falha ao consultar catálogo no MongoDB:",
      error,
    );
    return NextResponse.json(
      { error: "Catálogo indisponível no momento para validar o pedido." },
      { status: 503 },
    );
  }

  const catalogById = new Map<string, BiotratosProduct>(
    catalogProducts.map((product) => [product.id, product]),
  );

  const validatedItems: OrderItemInput[] = [];
  for (const item of requestedItems) {
    const product = catalogById.get(item.id);
    if (!product || product.inStock === false) {
      return NextResponse.json(
        { error: `Produto inválido ou indisponível: ${item.id}.` },
        { status: 400 },
      );
    }

    if (product.requiresPrescription) {
      return NextResponse.json(
        {
          error: `O produto "${product.title}" exige conferência de receita médica e não pode ser finalizado no checkout direto. Envie sua receita na página de manipulação.`,
        },
        { status: 400 },
      );
    }

    if (
      typeof product.pixPrice !== "number" ||
      !Number.isFinite(product.pixPrice) ||
      product.pixPrice <= 0
    ) {
      return NextResponse.json(
        { error: `Preço indisponível para o produto: ${item.id}.` },
        { status: 400 },
      );
    }

    validatedItems.push({
      id: product.id,
      name: product.title,
      quantity: item.quantity,
      price: product.pixPrice,
    });
  }

  try {
    const subtotal = Number(
      validatedItems
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
        .toFixed(2),
    );
    const deliveryFee = fulfillmentMethod === "delivery" ? DELIVERY_FEE : 0;
    const total = Number((subtotal + deliveryFee).toFixed(2));
    const orderNumber = generateOrderNumber();

    const record: OrderRecord = {
      orderNumber,
      customerName,
      customerPhone,
      fulfillmentMethod,
      deliveryAddress,
      requiresPrescription: false,
      prescriptionNotes,
      items: validatedItems,
      couponCode,
      subtotal,
      deliveryFee,
      total,
      status: "recebido",
      createdAt: new Date().toISOString(),
    };

    const col = await getOrdersCollection();
    await col.insertOne({ ...record });

    const itemLines = record.items
      .map(
        (i) =>
          `- ${i.quantity}x ${i.name} (R$ ${formatCurrencyForWhatsApp(i.price * i.quantity)})`,
      )
      .join("\n");

    const whatsappMessage = [
      `Olá Biotratos! Acabei de registrar o pedido *${record.orderNumber}* pelo site.`,
      `Nome: ${record.customerName}`,
      `Modalidade: ${record.fulfillmentMethod === "pickup" ? "Retirada na Av. Quatorze de Dezembro, 226 (Caieiras)" : `Entrega em: ${record.deliveryAddress}`}`,
      `Itens:\n${itemLines}`,
      `Total estimado: R$ ${formatCurrencyForWhatsApp(record.total)}`,
    ].join("\n");

    return NextResponse.json(
      {
        order: record,
        whatsappUrl: buildWhatsAppUrl(whatsappMessage),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/orders] Falha ao registrar pedido:", error);
    if (isMongoUnavailableError(error)) {
      return NextResponse.json(
        { error: "Banco indisponível para registrar o pedido no momento." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Não foi possível registrar o pedido no momento." },
      { status: 500 },
    );
  }
}
