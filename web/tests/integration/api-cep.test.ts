import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/cep/[cep]/route";

function callGet(cep: string) {
  return GET(new Request(`http://localhost:3000/api/cep/${cep}`), {
    params: Promise.resolve({ cep }),
  });
}

describe("GET /api/cep/[cep]", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns 400 for invalid CEP length without calling ViaCEP", async () => {
    const response = await callGet("12345");
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toMatch(/8 dígitos/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 404 when ViaCEP responds with erro: true", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ erro: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const response = await callGet("99999999");
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error).toMatch(/não encontrado/i);
  });

  it("returns 502 when ViaCEP returns a non-OK status", async () => {
    fetchMock.mockResolvedValue(new Response("Bad Gateway", { status: 500 }));

    const response = await callGet("07700170");
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toMatch(/indisponível/i);
  });

  it("returns 502 when fetch throws a network error", async () => {
    fetchMock.mockRejectedValue(new Error("timeout"));

    const response = await callGet("07700170");
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toMatch(/Não foi possível consultar o CEP/i);
  });

  it("returns normalized 200 response with cache header on success", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          cep: "07700-170",
          logradouro: "Avenida Quatorze de Dezembro",
          bairro: "Centro",
          localidade: "Caieiras",
          uf: "SP",
        }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    const response = await callGet("07700-170");
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://viacep.com.br/ws/07700170/json/",
      expect.objectContaining({ next: { revalidate: 86400 } }),
    );
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=86400");
    expect(body).toEqual({
      cep: "07700-170",
      street: "Avenida Quatorze de Dezembro",
      neighborhood: "Centro",
      city: "Caieiras",
      state: "SP",
    });
  });
});
