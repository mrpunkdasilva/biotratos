import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config";

describe("SITE_CONFIG", () => {
  it("defines brand identity and a valid formatted CNPJ", () => {
    expect(SITE_CONFIG.brandName).toBe("Biotratos");
    expect(SITE_CONFIG.cnpj).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
    expect(SITE_CONFIG.whatsappDigits).toMatch(/^55\d{10,11}$/);
  });

  it("defines the Caieiras store address", () => {
    expect(SITE_CONFIG.address.street).toContain("Av. Quatorze de Dezembro, 226");
    expect(SITE_CONFIG.address.city).toBe("Caieiras");
    expect(SITE_CONFIG.address.state).toBe("SP");
    expect(SITE_CONFIG.address.zip).toMatch(/^\d{5}-\d{3}$/);
    expect(SITE_CONFIG.address.full).toContain("Caieiras");
    expect(SITE_CONFIG.address.full).toContain(SITE_CONFIG.address.zip);
  });

  it("defines 'todos' plus all 9 pharmacy categories", () => {
    const ids = SITE_CONFIG.departments.map((d) => d.id);

    expect(SITE_CONFIG.departments).toHaveLength(10);
    expect(ids[0]).toBe("todos");
    expect(new Set(ids).size).toBe(10);

    const expectedCategories = [
      "cabelo",
      "rosto",
      "pes-e-unhas",
      "dores-e-articulacoes",
      "emagrecedores",
      "estimulantes-e-energeticos",
      "imunidade",
      "saude-e-bem-estar",
      "manipulacao",
    ];
    for (const category of expectedCategories) {
      expect(ids).toContain(category);
    }
  });

  it("uses softened pt-BR labels for weight control and energy categories", () => {
    const weightDept = SITE_CONFIG.departments.find(
      (d) => d.id === "emagrecedores",
    );
    const energyDept = SITE_CONFIG.departments.find(
      (d) => d.id === "estimulantes-e-energeticos",
    );

    expect(weightDept?.label).toBe("Controle de peso");
    expect(energyDept?.label).toBe("Energia e disposição");
  });
});

describe("buildWhatsAppUrl", () => {
  it("builds a wa.me URL targeting SITE_CONFIG.whatsappDigits with URL-encoded text", () => {
    const message = "Olá Biotratos! Pedido #123 & dúvida (caieiras/SP)\nLinha 2";
    const url = buildWhatsAppUrl(message);
    const parsed = new URL(url);

    expect(parsed.origin).toBe("https://wa.me");
    expect(parsed.pathname).toBe(`/${SITE_CONFIG.whatsappDigits}`);
    expect(url).toContain(`?text=${encodeURIComponent(message)}`);
    expect(parsed.searchParams.get("text")).toBe(message);
  });

  it("encodes empty messages cleanly", () => {
    const url = buildWhatsAppUrl("");
    expect(url).toBe(`https://wa.me/${SITE_CONFIG.whatsappDigits}?text=`);
  });
});
