import { describe, expect, it } from "vitest";
import {
  EMPTY_ADDRESS,
  formatFullAddress,
} from "@/components/cep-address-fields";

describe("EMPTY_ADDRESS", () => {
  it("initializes every address field as an empty string", () => {
    expect(EMPTY_ADDRESS).toEqual({
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
    });
  });
});

describe("formatFullAddress", () => {
  it("formats a complete address including complement and CEP", () => {
    const result = formatFullAddress({
      cep: "07700-170",
      street: "Av. Quatorze de Dezembro",
      number: "226",
      complement: "Sala 2",
      neighborhood: "Centro",
      city: "Caieiras",
      state: "SP",
    });

    expect(result).toBe(
      "Av. Quatorze de Dezembro, 226 (Sala 2) • Centro • Caieiras - SP • CEP 07700-170",
    );
  });

  it("omits empty complement parentheses", () => {
    const result = formatFullAddress({
      cep: "07700-170",
      street: "Av. Quatorze de Dezembro",
      number: "226",
      complement: "   ",
      neighborhood: "Centro",
      city: "Caieiras",
      state: "SP",
    });

    expect(result).toBe(
      "Av. Quatorze de Dezembro, 226 • Centro • Caieiras - SP • CEP 07700-170",
    );
  });

  it("formats a minimal address and trims surrounding whitespace", () => {
    const result = formatFullAddress({
      ...EMPTY_ADDRESS,
      street: "  Rua das Flores  ",
      number: " 42 ",
    });

    expect(result).toBe("Rua das Flores, 42");
  });

  it("returns an empty string when all fields are empty", () => {
    expect(formatFullAddress(EMPTY_ADDRESS)).toBe("");
  });
});
