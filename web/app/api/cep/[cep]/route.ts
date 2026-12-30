import { NextResponse } from "next/server";

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ cep: string }> },
) {
  const { cep } = await context.params;
  const digits = cep.replace(/\D/g, "");

  if (digits.length !== 8) {
    return NextResponse.json(
      { error: "Informe um CEP válido com 8 dígitos." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Serviço de CEP indisponível no momento." },
        { status: 502 },
      );
    }

    const data = (await response.json()) as ViaCepResponse;
    if (data.erro) {
      return NextResponse.json(
        { error: "CEP não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        cep: data.cep ?? digits,
        street: data.logradouro ?? "",
        neighborhood: data.bairro ?? "",
        city: data.localidade ?? "",
        state: data.uf ?? "",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Não foi possível consultar o CEP agora." },
      { status: 502 },
    );
  }
}
