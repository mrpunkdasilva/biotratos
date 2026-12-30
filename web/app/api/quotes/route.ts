import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getQuotesCollection, isMongoUnavailableError } from "@/lib/mongodb";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { readJsonWithLimit } from "@/lib/request-body";
import { buildWhatsAppUrl } from "@/lib/site-config";
import type {
  PrescriptionQuoteInput,
  PrescriptionQuoteRecord,
} from "@/lib/types";

const MAX_BODY_BYTES = 16_384;
const MAX_CUSTOMER_NAME_LENGTH = 120;
const MAX_CUSTOMER_PHONE_LENGTH = 30;
const MAX_CUSTOMER_EMAIL_LENGTH = 160;
const MAX_FORMULA_DESCRIPTION_LENGTH = 1000;
const MAX_NOTES_LENGTH = 500;

function generateProtocol(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `REC-${datePart}-${randomPart}`;
}

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(request, "quotes:post", {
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
      { error: "Dados da solicitação inválidos." },
      { status: 400 },
    );
  }

  const body = rawBody as Partial<PrescriptionQuoteInput>;
  const customerName =
    typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerPhone =
    typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
  const formulaDescription =
    typeof body.formulaDescription === "string"
      ? body.formulaDescription.trim()
      : "";

  if (!customerName || !customerPhone || !formulaDescription) {
    return NextResponse.json(
      {
        error:
          "Informe seu nome, WhatsApp e a descrição da fórmula ou receita.",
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

  if (body.customerEmail !== undefined && typeof body.customerEmail !== "string") {
    return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
  }
  const customerEmail = body.customerEmail?.trim() || undefined;
  if (customerEmail && customerEmail.length > MAX_CUSTOMER_EMAIL_LENGTH) {
    return NextResponse.json(
      {
        error: `E-mail deve ter no máximo ${MAX_CUSTOMER_EMAIL_LENGTH} caracteres.`,
      },
      { status: 400 },
    );
  }

  if (formulaDescription.length > MAX_FORMULA_DESCRIPTION_LENGTH) {
    return NextResponse.json(
      {
        error: `Descrição da fórmula deve ter no máximo ${MAX_FORMULA_DESCRIPTION_LENGTH} caracteres.`,
      },
      { status: 400 },
    );
  }

  if (body.notes !== undefined && typeof body.notes !== "string") {
    return NextResponse.json(
      { error: "Observações inválidas." },
      { status: 400 },
    );
  }
  const notes = body.notes?.trim() || undefined;
  if (notes && notes.length > MAX_NOTES_LENGTH) {
    return NextResponse.json(
      {
        error: `Observações devem ter no máximo ${MAX_NOTES_LENGTH} caracteres.`,
      },
      { status: 400 },
    );
  }

  let fulfillmentMethod: "pickup" | "delivery";
  if (body.fulfillmentMethod === undefined) {
    fulfillmentMethod = "pickup";
  } else if (
    body.fulfillmentMethod === "pickup" ||
    body.fulfillmentMethod === "delivery"
  ) {
    fulfillmentMethod = body.fulfillmentMethod;
  } else {
    return NextResponse.json(
      {
        error:
          "Modalidade de recebimento inválida. Use 'pickup' ou 'delivery'.",
      },
      { status: 400 },
    );
  }

  try {
    const protocol = generateProtocol();
    const record: PrescriptionQuoteRecord = {
      protocol,
      customerName,
      customerPhone,
      customerEmail,
      formulaDescription,
      fulfillmentMethod,
      notes,
      status: "pendente",
      createdAt: new Date().toISOString(),
    };

    const col = await getQuotesCollection();
    await col.insertOne({ ...record });

    const whatsappMessage = [
      `Olá Biotratos! Gostaria de orçar uma fórmula manipulada (Protocolo *${protocol}*).`,
      `Nome: ${record.customerName}`,
      `WhatsApp: ${record.customerPhone}`,
      `Fórmula / Receita: ${record.formulaDescription}`,
      `Modalidade: ${record.fulfillmentMethod === "pickup" ? "Retirar na loja (Caieiras - Centro)" : "Entrega local (Caieiras e região)"}`,
      record.notes ? `Observações: ${record.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return NextResponse.json(
      {
        quote: record,
        whatsappUrl: buildWhatsAppUrl(whatsappMessage),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/quotes] Falha ao registrar solicitação:", error);
    if (isMongoUnavailableError(error)) {
      return NextResponse.json(
        { error: "Banco indisponível para registrar a solicitação no momento." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Não foi possível registrar a solicitação no momento." },
      { status: 500 },
    );
  }
}
