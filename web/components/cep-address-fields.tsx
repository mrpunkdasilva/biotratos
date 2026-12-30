"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Grid,
  Input,
  MaskedInput,
  Stack,
  Text,
} from "@opalacorp/ametista";
import { MapPin, Pencil } from "lucide-react";

export interface CepAddressValue {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface CepAddressFieldsProps {
  value: CepAddressValue;
  onChange: (next: CepAddressValue) => void;
  required?: boolean;
  /** Shows a compact summary pill after ViaCEP resolves, expanding full fields on demand. */
  compact?: boolean;
}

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

export const EMPTY_ADDRESS: CepAddressValue = {
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

export function CepAddressFields({
  value,
  onChange,
  required = false,
  compact = false,
}: CepAddressFieldsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [manualOpen, setManualOpen] = useState(false);
  const lastFetchedCepRef = useRef("");
  const latestValueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const hasResolvedAddress = Boolean(
    value.street.trim() || value.neighborhood.trim() || value.city.trim(),
  );

  useEffect(() => {
    const digits = value.cep.replace(/\D/g, "");
    if (digits.length < 8) {
      setError(undefined);
      setLoading(false);
      lastFetchedCepRef.current = "";
      return;
    }

    if (digits === lastFetchedCepRef.current) return;

    const controller = new AbortController();
    lastFetchedCepRef.current = digits;
    setLoading(true);
    setError(undefined);

    fetch(`/api/cep/${digits}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "CEP não encontrado.");
          setManualOpen(true);
          return;
        }
        onChangeRef.current({
          ...latestValueRef.current,
          cep: data.cep || latestValueRef.current.cep,
          street: data.street || "",
          neighborhood: data.neighborhood || "",
          city: data.city || "",
          state: data.state || "",
        });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Erro ao consultar CEP. Preencha manualmente.");
        setManualOpen(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [value.cep]);

  const showFullFields = !compact || manualOpen || Boolean(error);

  return (
    <Stack space={3}>
      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
        <MaskedInput
          mask="cep"
          label="CEP"
          required={required}
          size="md"
          variant="filled"
          placeholder="07700-170"
          style={{ paddingLeft: "2.75rem" }}
          prefix={
            <MapPin className="size-4 text-am-muted" aria-hidden="true" />
          }
          hint={loading ? "Buscando endereço..." : undefined}
          error={error}
          value={value.cep}
          onValueChange={(masked) => onChange({ ...value, cep: masked })}
        />
        <Input
          label="Número"
          required={required}
          size="md"
          variant="filled"
          placeholder="Ex.: 226"
          value={value.number}
          onChange={(e) => onChange({ ...value, number: e.target.value })}
        />
      </Grid>

      {compact && hasResolvedAddress && !showFullFields ? (
        <Box className="rounded-xl border border-am-border bg-am-surface-muted px-3.5 py-2.5">
          <Stack
            direction="row"
            justify="between"
            align="center"
            space={2}
            className="flex-nowrap"
          >
            <Stack space={0} className="min-w-0">
              <Text className="truncate text-sm font-medium text-am-foreground">
                {value.street || "Logradouro não informado"}
              </Text>
              <Text className="truncate text-xs text-am-muted">
                {[value.neighborhood, `${value.city} - ${value.state}`]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>
            </Stack>
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              onClick={() => setManualOpen(true)}
              className="shrink-0"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Editar
            </Button>
          </Stack>
        </Box>
      ) : null}

      {showFullFields ? (
        <>
          <Input
            label="Rua / Avenida"
            required={required}
            size="md"
            variant="filled"
            placeholder="Ex.: Av. Quatorze de Dezembro"
            value={value.street}
            onChange={(e) => onChange({ ...value, street: e.target.value })}
          />

          <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
            <Input
              label="Bairro"
              required={required}
              size="md"
              variant="filled"
              placeholder="Ex.: Centro"
              value={value.neighborhood}
              onChange={(e) =>
                onChange({ ...value, neighborhood: e.target.value })
              }
            />
            <Input
              label="Complemento (opcional)"
              size="md"
              variant="filled"
              placeholder="Apto, bloco, ref."
              value={value.complement}
              onChange={(e) =>
                onChange({ ...value, complement: e.target.value })
              }
            />
          </Grid>

          <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
            <Input
              label="Cidade"
              required={required}
              size="md"
              variant="filled"
              placeholder="Caieiras"
              value={value.city}
              onChange={(e) => onChange({ ...value, city: e.target.value })}
            />
            <Input
              label="UF"
              required={required}
              size="md"
              variant="filled"
              maxLength={2}
              placeholder="SP"
              value={value.state}
              onChange={(e) =>
                onChange({ ...value, state: e.target.value.toUpperCase() })
              }
            />
          </Grid>
        </>
      ) : null}
    </Stack>
  );
}
