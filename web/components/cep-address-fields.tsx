"use client";

import {
  CepAddressFields as AmetistaCepAddressFields,
  EMPTY_CEP_ADDRESS,
  type CepAddressResult,
  type CepAddressValue,
} from "@opalacorp/ametista";

export type { CepAddressValue };

interface CepAddressFieldsProps {
  value: CepAddressValue;
  onChange: (next: CepAddressValue) => void;
  required?: boolean;
  /** Shows a compact summary pill after CEP resolves, expanding full fields on demand. */
  compact?: boolean;
}

export const EMPTY_ADDRESS: CepAddressValue = EMPTY_CEP_ADDRESS;

export function formatFullAddress(addr: CepAddressValue): string {
  const streetPart = [addr.street.trim(), addr.number.trim()]
    .filter(Boolean)
    .join(", ");
  const complementPart = addr.complement.trim()
    ? ` (${addr.complement.trim()})`
    : "";
  const cityState = [addr.city.trim(), addr.state.trim()]
    .filter(Boolean)
    .join(" - ");
  const cepPart = addr.cep.trim() ? `CEP ${addr.cep.trim()}` : "";

  return [
    `${streetPart}${complementPart}`,
    addr.neighborhood.trim(),
    cityState,
    cepPart,
  ]
    .filter(Boolean)
    .join(" • ");
}

async function lookupBiotratosCep(
  cepDigits: string,
  signal: AbortSignal,
): Promise<CepAddressResult | null> {
  const response = await fetch(`/api/cep/${cepDigits}`, { signal });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`CEP lookup failed (${response.status})`);
  }
  const data = (await response.json()) as Partial<CepAddressResult>;
  return {
    street: data.street ?? "",
    neighborhood: data.neighborhood ?? "",
    city: data.city ?? "",
    state: data.state ?? "",
  };
}

/**
 * Project adapter wrapping `@opalacorp/ametista` `CepAddressFields` with
 * Biotratos' cached BFF route (`/api/cep/[cep]`).
 */
export function CepAddressFields({
  value,
  onChange,
  required = false,
  compact = false,
}: CepAddressFieldsProps) {
  return (
    <AmetistaCepAddressFields
      value={value}
      onChange={onChange}
      onLookupCep={lookupBiotratosCep}
      required={required}
      compact={compact}
    />
  );
}
