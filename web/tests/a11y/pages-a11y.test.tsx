import { render, within } from "@testing-library/react";
import axe, { type Result } from "axe-core";
import {
  AmetistaProvider,
  CartProvider,
  ToastProvider,
  type CartProviderItem,
} from "@opalacorp/ametista";
import { describe, expect, it, vi } from "vitest";
import { BiotratosCheckoutPage } from "@/components/biotratos-checkout-page";
import { BiotratosLanding } from "@/components/biotratos-landing";
import { BiotratosPrescriptionPage } from "@/components/biotratos-prescription-page";
import { BiotratosShop } from "@/components/biotratos-shop";
import { Providers } from "@/components/providers";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

const AXE_OPTIONS: axe.RunOptions = {
  rules: {
    "color-contrast": { enabled: false },
    region: { enabled: false },
  },
};

function formatViolations(violations: Result[]): string {
  return violations
    .map((v) => {
      const nodes = v.nodes.map((n) => `  - ${n.target.join(" ")}`).join("\n");
      return `[${v.impact}] ${v.id}: ${v.help}\n${nodes}`;
    })
    .join("\n\n");
}

function assertLandmarksAndHeadingHierarchy(container: HTMLElement) {
  expect(container.querySelector("header")).toBeInTheDocument();
  expect(container.querySelector("main")).toBeInTheDocument();
  expect(container.querySelector("footer")).toBeInTheDocument();

  const headings = Array.from(
    container.querySelectorAll("h1, h2, h3, h4, h5, h6"),
  );
  const h1Count = headings.filter((h) => h.tagName === "H1").length;
  expect(h1Count, "Expected exactly one <h1> per page").toBe(1);

  let previousLevel = 0;
  for (const heading of headings) {
    const level = Number(heading.tagName[1]);
    expect(
      heading.textContent?.trim().length ?? 0,
      `Heading <${heading.tagName.toLowerCase()}> should not be empty`,
    ).toBeGreaterThan(0);

    if (previousLevel > 0) {
      expect(
        level - previousLevel,
        `Skipped heading level from <h${previousLevel}> to <h${level}> ("${heading.textContent?.trim()}")`,
      ).toBeLessThanOrEqual(1);
    }
    previousLevel = level;
  }
}

async function expectNoSevereAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, AXE_OPTIONS);
  const severeViolations = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  expect(severeViolations, formatViolations(severeViolations)).toEqual([]);
}

const SAMPLE_CART_ITEMS: CartProviderItem[] = [
  {
    id: "bt-cab-01",
    name: "Tônico Capilar Antiqueda Biotina 100ml",
    price: 68.9,
    quantity: 2,
    subtitle: "Frasco conta-gotas 100ml",
  },
];

describe("Page accessibility (axe-core, landmarks, and heading hierarchy)", () => {
  it("BiotratosLanding has zero critical/serious axe violations, proper landmarks, and valid headings", async () => {
    const { container } = render(
      <Providers>
        <BiotratosLanding
          featuredProducts={INITIAL_PRODUCTS.filter(
            (p) => !p.requiresPrescription,
          )}
        />
      </Providers>,
    );

    assertLandmarksAndHeadingHierarchy(container);
    const main = container.querySelector("main")!;
    expect(
      within(main).getByRole("heading", { level: 1 }),
    ).toBeInTheDocument();
    await expectNoSevereAxeViolations(container);
  });

  it("BiotratosShop has zero critical/serious axe violations, proper landmarks, and valid headings", async () => {
    const { container } = render(
      <Providers>
        <BiotratosShop initialProducts={INITIAL_PRODUCTS} />
      </Providers>,
    );

    assertLandmarksAndHeadingHierarchy(container);
    await expectNoSevereAxeViolations(container);
  });

  it("BiotratosPrescriptionPage has zero critical/serious axe violations, proper landmarks, and valid headings", async () => {
    const { container } = render(
      <Providers>
        <BiotratosPrescriptionPage />
      </Providers>,
    );

    assertLandmarksAndHeadingHierarchy(container);
    await expectNoSevereAxeViolations(container);
  });

  it("BiotratosCheckoutPage (empty cart) has zero critical/serious axe violations, proper landmarks, and valid headings", async () => {
    const { container } = render(
      <Providers>
        <BiotratosCheckoutPage />
      </Providers>,
    );

    assertLandmarksAndHeadingHierarchy(container);
    await expectNoSevereAxeViolations(container);
  });

  it("BiotratosCheckoutPage (populated cart) has zero critical/serious axe violations, proper landmarks, and valid headings", async () => {
    const { container } = render(
      <AmetistaProvider lang="pt-BR">
        <CartProvider defaultItems={SAMPLE_CART_ITEMS}>
          <ToastProvider>
            <BiotratosCheckoutPage />
          </ToastProvider>
        </CartProvider>
      </AmetistaProvider>,
    );

    assertLandmarksAndHeadingHierarchy(container);
    await expectNoSevereAxeViolations(container);
  });
});
