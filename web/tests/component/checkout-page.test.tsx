import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AmetistaProvider,
  CartProvider,
  ToastProvider,
  type CartProviderItem,
} from "@opalacorp/ametista";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BiotratosCheckoutPage } from "@/components/biotratos-checkout-page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/checkout",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

const SAMPLE_ITEMS: CartProviderItem[] = [
  {
    id: "bt-cab-01",
    name: "Tônico Capilar Antiqueda Biotina 100ml",
    price: 68.9,
    quantity: 1,
    subtitle: "Frasco conta-gotas 100ml",
  },
  {
    id: "bt-ros-01",
    name: "Sérum Facial Vitamina C 30ml",
    price: 89.0,
    quantity: 1,
    subtitle: "Frasco pump airless 30ml",
  },
];

function renderCheckout(defaultItems: CartProviderItem[] = []) {
  return render(
    <AmetistaProvider lang="pt-BR">
      <CartProvider defaultItems={defaultItems}>
        <ToastProvider>
          <BiotratosCheckoutPage />
        </ToastProvider>
      </CartProvider>
    </AmetistaProvider>,
  );
}

describe("BiotratosCheckoutPage", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders empty cart state when no items are present", () => {
    renderCheckout([]);

    expect(
      screen.getByRole("heading", { name: /Finalizar pedido/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Sua sacola está vazia/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ir para a loja online/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Enviar receita/i }),
    ).toBeInTheDocument();
  });

  it("renders populated cart summary with defaultItems", () => {
    renderCheckout(SAMPLE_ITEMS);

    expect(
      screen.getByRole("heading", { name: /Resumo da sacola/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("2 itens")).toBeInTheDocument();
    expect(screen.getByText(SAMPLE_ITEMS[0].name)).toBeInTheDocument();
    expect(screen.getByText(SAMPLE_ITEMS[1].name)).toBeInTheDocument();
    expect(screen.getByText("Grátis")).toBeInTheDocument();
    // 68.90 + 89.00 = 157.90 (subtotal and total)
    expect(screen.getAllByText(/R\$\s*157,90/)).toHaveLength(2);
  });

  it("increments and decrements item quantities and recalculates totals", async () => {
    const user = userEvent.setup();
    renderCheckout([SAMPLE_ITEMS[0]]);

    expect(screen.getByText("1 item")).toBeInTheDocument();
    // Unit price + subtotal + total = 3 occurrences of R$ 68,90
    expect(screen.getAllByText(/R\$\s*68,90/).length).toBeGreaterThanOrEqual(2);

    await user.click(
      screen.getByRole("button", {
        name: `Aumentar quantidade de ${SAMPLE_ITEMS[0].name}`,
      }),
    );

    expect(screen.getByText("2 itens")).toBeInTheDocument();
    expect(screen.getAllByText(/R\$\s*137,80/).length).toBeGreaterThanOrEqual(2);

    await user.click(
      screen.getByRole("button", {
        name: `Diminuir quantidade de ${SAMPLE_ITEMS[0].name}`,
      }),
    );

    expect(screen.getByText("1 item")).toBeInTheDocument();
    expect(screen.getAllByText(/R\$\s*68,90/).length).toBeGreaterThanOrEqual(2);
  });

  it("toggles between 'Retirar na loja' and 'Receber em casa', showing CEP fields and adding R$ 12 fee", async () => {
    const user = userEvent.setup();
    renderCheckout([SAMPLE_ITEMS[0]]);

    const pickupRadio = screen.getByRole("radio", { name: /Retirar na loja/i });
    const deliveryRadio = screen.getByRole("radio", { name: /Receber em casa/i });

    expect(pickupRadio).toHaveAttribute("aria-checked", "true");
    expect(deliveryRadio).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByLabelText(/^CEP/i)).not.toBeInTheDocument();
    expect(screen.getByText("Grátis")).toBeInTheDocument();

    await user.click(deliveryRadio);

    expect(deliveryRadio).toHaveAttribute("aria-checked", "true");
    expect(pickupRadio).toHaveAttribute("aria-checked", "false");
    expect(screen.getByLabelText(/^CEP/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Número/i)).toBeInTheDocument();
    // Delivery fee R$ 12,00 appears in selector badge and summary row
    expect(screen.getAllByText(/R\$\s*12,00/).length).toBeGreaterThanOrEqual(2);
    // 68.90 + 12.00 = 80.90
    expect(screen.getByText(/R\$\s*80,90/)).toBeInTheDocument();

    await user.click(pickupRadio);

    expect(pickupRadio).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByLabelText(/^CEP/i)).not.toBeInTheDocument();
    expect(screen.getByText("Grátis")).toBeInTheDocument();
  });

  it("submits pickup order to POST /api/orders and displays confirmation", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        order: {
          orderNumber: "BT-2026-0042",
          total: 68.9,
        },
        whatsappUrl: "https://wa.me/5511974974976?text=Pedido",
      }),
    });

    renderCheckout([SAMPLE_ITEMS[0]]);

    await user.type(screen.getByLabelText(/Seu nome/i), "Maria Silva");
    await user.type(
      within(screen.getByRole("main")).getByLabelText(/WhatsApp/i),
      "11999998888",
    );
    await user.type(screen.getByLabelText(/Observações/i), "Retiro à tarde");

    await user.click(
      screen.getByRole("button", { name: /Confirmar e ir para o WhatsApp/i }),
    );

    await waitFor(() => {
      const orderCalls = fetchMock.mock.calls.filter(
        ([u]) => u === "/api/orders",
      );
      expect(orderCalls).toHaveLength(1);
    });

    const [url, options] = fetchMock.mock.calls.find(
      ([u]) => u === "/api/orders",
    )!;
    expect(url).toBe("/api/orders");
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "Content-Type": "application/json" });

    const payload = JSON.parse(options.body);
    expect(payload).toMatchObject({
      customerName: "Maria Silva",
      fulfillmentMethod: "pickup",
      requiresPrescription: false,
      prescriptionNotes: "Retiro à tarde",
      items: [
        {
          id: SAMPLE_ITEMS[0].id,
          name: SAMPLE_ITEMS[0].name,
          quantity: 1,
          price: 68.9,
        },
      ],
    });
    expect(payload.customerPhone.replace(/\D/g, "")).toBe("11999998888");
    expect(payload.deliveryAddress).toBeUndefined();

    await waitFor(() => {
      expect(
        within(screen.getByRole("main")).getByText(
          /Pedido BT-2026-0042 registrado com sucesso!/i,
        ),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /Enviar pedido no WhatsApp/i }),
    ).toBeInTheDocument();
  });

  it("submits delivery order with resolved CEP address to POST /api/orders", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation((url: string) => {
      if (url.startsWith("/api/cep/")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            cep: "07700-170",
            street: "Av. Quatorze de Dezembro",
            neighborhood: "Centro",
            city: "Caieiras",
            state: "SP",
          }),
        });
      }
      if (url === "/api/orders") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            order: {
              orderNumber: "BT-2026-0043",
              total: 80.9,
            },
            whatsappUrl: "https://wa.me/5511974974976?text=Entrega",
          }),
        });
      }
      if (url === "/api/analytics") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ok: true, persisted: true }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    renderCheckout([SAMPLE_ITEMS[0]]);

    await user.click(screen.getByRole("radio", { name: /Receber em casa/i }));
    await user.type(screen.getByLabelText(/^CEP/i), "07700170");

    await waitFor(() => {
      expect(screen.getByLabelText(/^Rua \/ Avenida/i)).toHaveValue(
        "Av. Quatorze de Dezembro",
      );
    });

    await user.type(screen.getByLabelText(/^Número/i), "226");
    await user.type(screen.getByLabelText(/Seu nome/i), "João Souza");
    await user.type(
      within(screen.getByRole("main")).getByLabelText(/WhatsApp/i),
      "11988887777",
    );

    await user.click(
      screen.getByRole("button", { name: /Confirmar e ir para o WhatsApp/i }),
    );

    await waitFor(() => {
      expect(
        within(screen.getByRole("main")).getByText(
          /Pedido BT-2026-0043 registrado com sucesso!/i,
        ),
      ).toBeInTheDocument();
    });

    const orderCall = fetchMock.mock.calls.find(([u]) => u === "/api/orders");
    expect(orderCall).toBeDefined();
    const payload = JSON.parse(orderCall![1].body);
    expect(payload.fulfillmentMethod).toBe("delivery");
    expect(payload.deliveryAddress).toBe(
      "Av. Quatorze de Dezembro, 226 • Centro • Caieiras - SP • CEP 07700-170",
    );
  });
});
