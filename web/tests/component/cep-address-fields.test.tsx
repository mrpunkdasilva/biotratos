import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AmetistaProvider } from "@opalacorp/ametista";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CepAddressFields,
  EMPTY_ADDRESS,
  formatFullAddress,
  type CepAddressValue,
} from "@/components/cep-address-fields";

interface HarnessProps {
  initialValue?: CepAddressValue;
  compact?: boolean;
  required?: boolean;
  onChangeSpy?: (next: CepAddressValue) => void;
}

function CepHarness({
  initialValue = EMPTY_ADDRESS,
  compact = false,
  required = false,
  onChangeSpy,
}: HarnessProps) {
  const [value, setValue] = useState<CepAddressValue>(initialValue);

  return (
    <AmetistaProvider lang="pt-BR">
      <CepAddressFields
        value={value}
        compact={compact}
        required={required}
        onChange={(next) => {
          onChangeSpy?.(next);
          setValue(next);
        }}
      />
    </AmetistaProvider>
  );
}

describe("CepAddressFields", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("auto-looks up address once when 8 digits are typed and avoids re-fetch loops", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        cep: "07700-170",
        street: "Av. Quatorze de Dezembro",
        neighborhood: "Centro",
        city: "Caieiras",
        state: "SP",
      }),
    });

    render(<CepHarness />);

    const cepInput = screen.getByLabelText(/^CEP/i);
    await user.type(cepInput, "0770017");
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(cepInput, "0");

    await waitFor(() => {
      expect(screen.getByLabelText(/^Logradouro/i)).toHaveValue(
        "Av. Quatorze de Dezembro",
      );
    });

    expect(screen.getByLabelText(/^Bairro/i)).toHaveValue("Centro");
    expect(screen.getByLabelText(/^Cidade/i)).toHaveValue("Caieiras");
    expect(screen.getByLabelText(/^UF/i)).toHaveValue("SP");

    // Updating another field causes parent re-renders with a new inline onChange handler
    await user.type(screen.getByLabelText(/^Número/i), "226");
    await user.type(screen.getByLabelText(/Complemento/i), "Sala 2");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/cep/07700170",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("fetches exactly once per unique CEP when the user changes to another CEP", async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          cep: "07700-170",
          street: "Av. Quatorze de Dezembro",
          neighborhood: "Centro",
          city: "Caieiras",
          state: "SP",
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          cep: "01310-100",
          street: "Av. Paulista",
          neighborhood: "Bela Vista",
          city: "São Paulo",
          state: "SP",
        }),
      });

    render(<CepHarness />);

    const cepInput = screen.getByLabelText(/^CEP/i);
    await user.type(cepInput, "07700170");

    await waitFor(() => {
      expect(screen.getByLabelText(/^Logradouro/i)).toHaveValue(
        "Av. Quatorze de Dezembro",
      );
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.clear(cepInput);
    await user.type(cepInput, "01310100");

    await waitFor(() => {
      expect(screen.getByLabelText(/^Logradouro/i)).toHaveValue(
        "Av. Paulista",
      );
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/cep/07700170",
      expect.any(Object),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/cep/01310100",
      expect.any(Object),
    );
  });

  it("shows summary pill in compact mode and expands full fields on clicking 'Editar'", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        cep: "07700-170",
        street: "Av. Quatorze de Dezembro",
        neighborhood: "Centro",
        city: "Caieiras",
        state: "SP",
      }),
    });

    render(<CepHarness compact />);

    await user.type(screen.getByLabelText(/^CEP/i), "07700170");

    await waitFor(() => {
      expect(screen.getByLabelText(/^Logradouro/i)).toHaveValue(
        "Av. Quatorze de Dezembro",
      );
    });

    await user.click(screen.getByRole("button", { name: /Concluir edição/i }));
    expect(screen.getByTestId("cep-address-compact")).toHaveTextContent(
      "Av. Quatorze de Dezembro",
    );

    await user.click(screen.getByRole("button", { name: /Alterar/i }));

    expect(screen.getByLabelText(/^Logradouro/i)).toHaveValue(
      "Av. Quatorze de Dezembro",
    );
    expect(screen.getByLabelText(/^Bairro/i)).toHaveValue("Centro");
    expect(screen.getByLabelText(/^Cidade/i)).toHaveValue("Caieiras");
    expect(screen.getByLabelText(/^UF/i)).toHaveValue("SP");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("displays an error and expands manual fields when CEP is not found", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ error: "CEP não encontrado." }),
    });

    render(<CepHarness compact />);

    await user.type(screen.getByLabelText(/^CEP/i), "99999999");

    await waitFor(() => {
      expect(
        screen.getByText(
          "Não foi possível consultar o CEP agora. Preencha manualmente.",
        ),
      ).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/^Logradouro/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Bairro/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Cidade/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^UF/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("handles network failure gracefully and opens manual fields", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<CepHarness compact />);

    await user.type(screen.getByLabelText(/^CEP/i), "07700170");

    await waitFor(() => {
      expect(
        screen.getByText(
          "Não foi possível consultar o CEP agora. Preencha manualmente.",
        ),
      ).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/^Logradouro/i)).toBeInTheDocument();
  });

  it("formats full address string correctly", () => {
    expect(
      formatFullAddress({
        cep: "07700-170",
        street: "Av. Quatorze de Dezembro",
        number: "226",
        complement: "Loja 1",
        neighborhood: "Centro",
        city: "Caieiras",
        state: "SP",
      }),
    ).toBe(
      "Av. Quatorze de Dezembro, 226 (Loja 1) • Centro • Caieiras - SP • CEP 07700-170",
    );
  });
});
