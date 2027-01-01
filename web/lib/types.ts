import type { StorefrontProduct } from "@opalacorp/ametista";

export type CategorySlug =
  | "cabelo"
  | "rosto"
  | "pes-e-unhas"
  | "dores-e-articulacoes"
  | "emagrecedores"
  | "estimulantes-e-energeticos"
  | "imunidade"
  | "saude-e-bem-estar"
  | "manipulacao";

export interface BiotratosProduct extends StorefrontProduct {
  slug: string;
  categorySlug: CategorySlug;
  categoryLabel: string;
  activeIngredients: string[];
  presentation: string;
  dosage: string;
  description: string;
  requiresPrescription: boolean;
  inStock: boolean;
  featured?: boolean;
}

export interface OrderItemInput {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillmentMethod: "pickup" | "delivery";
  deliveryAddress?: string;
  requiresPrescription: boolean;
  prescriptionNotes?: string;
  items: OrderItemInput[];
  couponCode?: string;
}

export interface OrderRecord extends CreateOrderInput {
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: "recebido" | "em-analise" | "pronto-retirada" | "entregue";
  createdAt: string;
}

export interface PrescriptionQuoteInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  formulaDescription: string;
  fulfillmentMethod: "pickup" | "delivery";
  notes?: string;
}

export interface PrescriptionQuoteRecord extends PrescriptionQuoteInput {
  protocol: string;
  status: "pendente" | "orcado" | "aprovado";
  createdAt: string;
}

export type AnalyticsEventName =
  | "page_view"
  | "view_product"
  | "add_to_cart"
  | "search_catalog"
  | "filter_catalog"
  | "compare_product"
  | "begin_checkout"
  | "order_created"
  | "quote_created"
  | "whatsapp_click"
  | "cep_lookup";

export type AnalyticsMetadataValue = string | number | boolean;

export interface AnalyticsEventInput {
  event: AnalyticsEventName;
  path?: string;
  sessionId?: string;
  metadata?: Record<string, AnalyticsMetadataValue>;
}

export interface AnalyticsEventRecord extends AnalyticsEventInput {
  path: string;
  sessionId: string;
  timestamp: string;
}

export type UserRole = "customer" | "admin";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}
