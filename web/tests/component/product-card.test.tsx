import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AmetistaProvider, CartProvider, useCart } from "@opalacorp/ametista";
import { describe, expect, it, vi } from "vitest";
import { BiotratosProductCard } from "@/components/biotratos-product-card";
import type { BiotratosProduct } from "@/lib/types";

const READY_PRODUCT: BiotratosProduct = {
  id: "bt-test-01",
  slug: "tonico-capilar-teste",
  title: "Tônico Capilar Antiqueda Biotina 100ml",
  category: "Cabelo",
  categorySlug: "cabelo",
  categoryLabel: "Cabelo",
  imageUrl: "/products/cabelo-tonico.webp",
  imageAlt: "Frasco de Tônico Capilar Antiqueda 100ml",
  pixPrice: 68.9,
  installmentPrice: 72.5,
  installmentCount: 3,
  originalPrice: 84.0,
  badges: ["Mais vendido"],
  rating: 4.9,
  reviewCount: 38,
  activeIngredients: ["Biotina 0,5%", "D-Pantenol 2%"],
  presentation: "Frasco conta-gotas 100ml",
  dosage: "Aplicar 20 gotas à noite.",
  description: "Fórmula manipulada para fortalecimento capilar.",
  requiresPrescription: false,
  inStock: true,
  featured: true,
};

const PRESCRIPTION_PRODUCT: BiotratosProduct = {
  ...READY_PRODUCT,
  id: "bt-rx-01",
  slug: "formula-sob-prescricao",
  title: "Fórmula Manipulada Sob Prescrição",
  category: "Manipulação",
  categorySlug: "manipulacao",
  categoryLabel: "Manipulação",
  pixPrice: 0,
  installmentPrice: 0,
  installmentCount: 1,
  originalPrice: undefined,
  requiresPrescription: true,
  badges: ["Sob receita"],
};

function CartProbe() {
  const cart = useCart();
  return (
    <div data-testid="cart-probe">
      <span data-testid="cart-count">{cart?.totalCount ?? 0}</span>
      <span data-testid="cart-subtotal">{cart?.subtotal.toFixed(2) ?? "0.00"}</span>
      <span data-testid="cart-items">
        {(cart?.items ?? []).map((i) => `${i.id}:${i.quantity}`).join(",")}
      </span>
    </div>
  );
}

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <AmetistaProvider lang="pt-BR">
      <CartProvider>
        {ui}
        <CartProbe />
      </CartProvider>
    </AmetistaProvider>,
  );
}

describe("BiotratosProductCard", () => {
  it("renders list layout with pricing, review count label, and badges", () => {
    renderWithProviders(<BiotratosProductCard product={READY_PRODUCT} layout="list" />);

    expect(
      screen.getByRole("article", { name: READY_PRODUCT.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(/\(38 avaliações\)/i)).toBeInTheDocument();
    expect(screen.getByText("Mais vendido")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*68,90/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*84,00/)).toBeInTheDocument();
    expect(screen.getByText(/ou 3x de/i)).toBeInTheDocument();
    expect(screen.getByText(READY_PRODUCT.presentation)).toBeInTheDocument();
  });

  it("renders grid layout with compact review count and image", () => {
    renderWithProviders(<BiotratosProductCard product={READY_PRODUCT} layout="grid" />);

    expect(
      screen.getByRole("article", { name: READY_PRODUCT.title }),
    ).toBeInTheDocument();
    expect(screen.getByText("(38)")).toBeInTheDocument();
    expect(screen.queryByText(/avaliações/i)).not.toBeInTheDocument();
    expect(screen.getByAltText(READY_PRODUCT.imageAlt)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*68,90/)).toBeInTheDocument();
  });

  it("toggles wishlist aria-pressed state and label in list layout", async () => {
    const user = userEvent.setup();
    renderWithProviders(<BiotratosProductCard product={READY_PRODUCT} layout="list" />);

    const favButton = screen.getByRole("button", {
      name: `Favoritar ${READY_PRODUCT.title}`,
    });
    expect(favButton).toHaveAttribute("aria-pressed", "false");

    await user.click(favButton);
    const removeFavButton = screen.getByRole("button", {
      name: `Remover ${READY_PRODUCT.title} dos favoritos`,
    });
    expect(removeFavButton).toHaveAttribute("aria-pressed", "true");

    await user.click(removeFavButton);
    expect(
      screen.getByRole("button", { name: `Favoritar ${READY_PRODUCT.title}` }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles wishlist aria-pressed state in grid layout", async () => {
    const user = userEvent.setup();
    renderWithProviders(<BiotratosProductCard product={READY_PRODUCT} layout="grid" />);

    const favButton = screen.getByRole("button", {
      name: `Favoritar ${READY_PRODUCT.title}`,
    });
    expect(favButton).toHaveAttribute("aria-pressed", "false");

    await user.click(favButton);
    expect(
      screen.getByRole("button", {
        name: `Remover ${READY_PRODUCT.title} dos favoritos`,
      }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onQuickView when clicking 'Ver detalhes'", async () => {
    const user = userEvent.setup();
    const onQuickView = vi.fn();

    renderWithProviders(
      <BiotratosProductCard
        product={READY_PRODUCT}
        layout="list"
        onQuickView={onQuickView}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Ver detalhes/i }));
    expect(onQuickView).toHaveBeenCalledTimes(1);
    expect(onQuickView).toHaveBeenCalledWith(READY_PRODUCT);
  });

  it("renders compare toggle state and calls onCompare", async () => {
    const user = userEvent.setup();
    const onCompare = vi.fn();

    const { rerender } = render(
      <AmetistaProvider lang="pt-BR">
        <CartProvider>
          <BiotratosProductCard
            product={READY_PRODUCT}
            layout="grid"
            isCompared={false}
            onCompare={onCompare}
          />
        </CartProvider>
      </AmetistaProvider>,
    );

    const compareButton = screen.getByRole("button", { name: /^Comparar$/i });
    await user.click(compareButton);
    expect(onCompare).toHaveBeenCalledTimes(1);
    expect(onCompare).toHaveBeenCalledWith(READY_PRODUCT);

    rerender(
      <AmetistaProvider lang="pt-BR">
        <CartProvider>
          <BiotratosProductCard
            product={READY_PRODUCT}
            layout="grid"
            isCompared={true}
            onCompare={onCompare}
          />
        </CartProvider>
      </AmetistaProvider>,
    );

    const comparingButton = screen.getByRole("button", {
      name: /^Comparando$/i,
    });
    expect(comparingButton).toBeInTheDocument();
    await user.click(comparingButton);
    expect(onCompare).toHaveBeenCalledTimes(2);
  });

  it("syncs 'Adicionar à sacola' with CartProvider and invokes onAddToCart", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();

    renderWithProviders(
      <BiotratosProductCard
        product={READY_PRODUCT}
        layout="list"
        onAddToCart={onAddToCart}
      />,
    );

    expect(screen.getByTestId("cart-count")).toHaveTextContent("0");

    const addButton = screen.getByRole("button", {
      name: /Adicionar à sacola/i,
    });
    await user.click(addButton);

    expect(screen.getByTestId("cart-count")).toHaveTextContent("1");
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("68.90");
    expect(screen.getByTestId("cart-items")).toHaveTextContent(
      `${READY_PRODUCT.id}:1`,
    );
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(READY_PRODUCT);
  });

  it("shows 'Orçar receita' for prescription items and does not add them to cart", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();

    renderWithProviders(
      <BiotratosProductCard
        product={PRESCRIPTION_PRODUCT}
        layout="list"
        onAddToCart={onAddToCart}
      />,
    );

    expect(screen.getByText("Sob orçamento")).toBeInTheDocument();
    expect(screen.getByText("Análise farmacêutica")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Adicionar à sacola/i }),
    ).not.toBeInTheDocument();

    const quoteButton = screen.getByRole("button", { name: /Orçar receita/i });
    await user.click(quoteButton);

    expect(screen.getByTestId("cart-count")).toHaveTextContent("0");
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("0.00");
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(PRESCRIPTION_PRODUCT);
  });
});
