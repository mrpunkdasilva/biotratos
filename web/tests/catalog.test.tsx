import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BiotratosCheckoutPage } from "@/components/biotratos-checkout-page";
import { BiotratosLanding } from "@/components/biotratos-landing";
import { BiotratosPrescriptionPage } from "@/components/biotratos-prescription-page";
import { BiotratosShop } from "@/components/biotratos-shop";
import { Providers } from "@/components/providers";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";
import { SITE_CONFIG } from "@/lib/site-config";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Biotratos Landing, Loja & Receita (Ametista)", () => {
  it("covers all 9 pharmacy categories in the seed catalog", () => {
    const categories = new Set(INITIAL_PRODUCTS.map((p) => p.categorySlug));
    const expected = SITE_CONFIG.departments
      .map((d) => d.id)
      .filter((id) => id !== "todos");

    for (const slug of expected) {
      expect(categories.has(slug)).toBe(true);
    }
  });

  it("renders conversion landing page with updated pt-BR copy and zero color-scheme warning", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <Providers>
        <BiotratosLanding
          featuredProducts={INITIAL_PRODUCTS.filter(
            (p) => !p.requiresPrescription,
          )}
        />
      </Providers>,
    );

    expect(
      screen.getByRole("heading", {
        name: /Fórmulas manipuladas com rigor, acolhimento e preço justo/i,
      }),
    ).toBeInTheDocument();

    expect(screen.queryByText(/Espiar/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Ver detalhes/i }).length).toBeGreaterThan(0);
    expect(errorSpy).not.toHaveBeenCalledWith(
      expect.stringContaining("color-scheme"),
    );

    errorSpy.mockRestore();
  });

  it("renders /loja without technical MongoDB badge or Compra orientada e segura alert", () => {
    render(
      <Providers>
        <BiotratosShop initialProducts={INITIAL_PRODUCTS} />
      </Providers>,
    );

    expect(
      screen.getByRole("heading", { name: /E-commerce Biotratos/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Sincronizado com MongoDB/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Compra orientada e segura/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Espiar/i)).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Ver detalhes/i }).length,
    ).toBeGreaterThan(0);
  });

  it("renders /receita with direct persistence and updated pickup badge", () => {
    render(
      <Providers>
        <BiotratosPrescriptionPage />
      </Providers>,
    );

    expect(
      screen.getByRole("button", { name: /Confirmar e continuar no WhatsApp/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Retirada sem taxa/i)).toBeInTheDocument();
    expect(
      screen.getByText(/não salvamos a imagem da sua receita aqui/i),
    ).toBeInTheDocument();
  });

  it("renders /checkout empty state cleanly when cart has no items", () => {
    render(
      <Providers>
        <BiotratosCheckoutPage />
      </Providers>,
    );

    expect(
      screen.getByRole("heading", { name: /Finalizar pedido/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Sua sacola está vazia/i),
    ).toBeInTheDocument();
  });
});
